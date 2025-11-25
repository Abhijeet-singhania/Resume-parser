import os
import json
from datetime import timedelta
from django.utils import timezone
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework import status
from django.shortcuts import get_object_or_404
from django.http import HttpResponse, Http404
from mimetypes import guess_type
from django.core.files.base import ContentFile
from .models import Candidate, DocumentRequest
from .serializers import CandidateSerializer, DocumentRequestSerializer
from .services import extract_resume_data, generate_document_request_email, encrypt_bytes, decrypt_bytes

class CandidateUploadView(APIView):
    parser_classes = (MultiPartParser, FormParser)
    def post(self, request):
        file = request.FILES.get('resume_file')
        if not file:
            return Response({'error': 'No file uploaded.'}, status=status.HTTP_400_BAD_REQUEST)
        # Save file temporarily
        candidate = Candidate(resume_file=file, extraction_status='PENDING')
        candidate.save()

        data = extract_resume_data(candidate.resume_file.path)

        # Treat missing or empty parse as invalid / non‑resume document
        if not isinstance(data, dict):
            candidate.delete()
            return Response(
                {'error': 'Could not parse this document as a resume.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        name = (data.get('name') or '').strip()
        email = (data.get('email') or '').strip()
        phone = (data.get('phone') or '').strip()
        skills = data.get('skills') or []

        # Strict check: must have a name, at least one contact (email or phone), and at least 1 skill
        if not name or (not email and not phone) or not skills:
            candidate.delete()
            return Response(
                {'error': 'Uploaded file does not look like a valid resume. Please upload a proper resume PDF.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # Basic fields
        candidate.name = name
        candidate.email = email
        candidate.phone = phone

        # Company / designation: support a few common alternative keys from the LLM
        company = (
            data.get('company')
            or data.get('company_name')
            or data.get('current_company')
            or data.get('employer')
        )
        designation = (
            data.get('designation')
            or data.get('role')
            or data.get('job_title')
            or data.get('current_title')
        )
        candidate.company = company
        candidate.designation = designation
        candidate.skills = json.dumps(skills)
        candidate.confidence_score = data.get('confidence_score', 0)
        candidate.education = data.get('education', '')
        candidate.extraction_status = 'COMPLETED'
        candidate.save()
        return Response(CandidateSerializer(candidate).data)

class CandidateListView(APIView):
    def get(self, request):
        candidates = Candidate.objects.all()
        return Response(CandidateSerializer(candidates, many=True).data)


class CandidateDetailView(APIView):
    def delete(self, request, pk):
        candidate = get_object_or_404(Candidate, pk=pk)
        candidate.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

class RequestDocsView(APIView):
    def post(self, request, pk):
        candidate = get_object_or_404(Candidate, pk=pk)
        # designation comes from candidate.designation, not skills JSON
        designation = candidate.designation or ''

        # First create a DocumentRequest row with a secure token and 24h expiry
        from uuid import uuid4
        token = uuid4().hex
        expires_at = timezone.now() + timedelta(hours=24)
        doc_req = DocumentRequest.objects.create(
            candidate=candidate,
            email_content_log='',
            status='REQUESTED',
            token=token,
            expires_at=expires_at,
        )

        # Build unique frontend upload link using the token
        # Base URL comes from FRONTEND_URL env var, falls back to local dev URL
        frontend_base = os.environ.get("FRONTEND_URL", "http://localhost:5173")
        upload_link = f"{frontend_base.rstrip('/')}/upload/{token}/"

        # AI-generated message (includes instructions + this exact secure link)
        email_text = generate_document_request_email(candidate.name, designation, upload_link)

        # Save final text and link on the request
        doc_req.email_content_log = email_text
        doc_req.upload_link = upload_link
        doc_req.save()

        return Response({'email': email_text, 'request_id': doc_req.id, 'upload_link': upload_link, 'token': token, 'expires_at': expires_at})

class DocumentRequestDetailView(APIView):
    def get(self, request, pk):
        doc_req = get_object_or_404(DocumentRequest, pk=pk)
        return Response(DocumentRequestSerializer(doc_req).data)

class DocumentRequestByTokenView(APIView):
    def get(self, request, token):
        now = timezone.now()
        doc_req = get_object_or_404(DocumentRequest, token=token, expires_at__gt=now)
        return Response(DocumentRequestSerializer(doc_req).data)

class CandidateDocsView(APIView):
    def get(self, request, pk):
        docs = DocumentRequest.objects.filter(candidate_id=pk).order_by('-id')
        return Response(DocumentRequestSerializer(docs, many=True).data)

class SubmitDocsView(APIView):
    parser_classes = (MultiPartParser, FormParser)
    def post(self, request, pk):
        # Use the latest document request for this candidate
        doc_req = DocumentRequest.objects.filter(candidate_id=pk).order_by('-id').first()
        if not doc_req:
            return Response({'error': 'No document request found for this candidate.'}, status=status.HTTP_404_NOT_FOUND)
        pan = request.FILES.get('pan_image')
        aadhaar = request.FILES.get('aadhaar_image')
        if pan:
            encrypted_pan = encrypt_bytes(pan.read())
            doc_req.pan_image.save(pan.name, ContentFile(encrypted_pan), save=False)
        if aadhaar:
            encrypted_aadhaar = encrypt_bytes(aadhaar.read())
            doc_req.aadhaar_image.save(aadhaar.name, ContentFile(encrypted_aadhaar), save=False)
        doc_req.status = 'SUBMITTED'
        doc_req.save()
        return Response(DocumentRequestSerializer(doc_req).data)

class SubmitDocsByTokenView(APIView):
    parser_classes = (MultiPartParser, FormParser)
    def post(self, request, token):
        now = timezone.now()
        doc_req = DocumentRequest.objects.filter(token=token, expires_at__gt=now).order_by('-id').first()
        if not doc_req:
            return Response({'error': 'This upload link is invalid or has expired.'}, status=status.HTTP_404_NOT_FOUND)
        pan = request.FILES.get('pan_image')
        aadhaar = request.FILES.get('aadhaar_image')
        if pan:
            encrypted_pan = encrypt_bytes(pan.read())
            doc_req.pan_image.save(pan.name, ContentFile(encrypted_pan), save=False)
        if aadhaar:
            encrypted_aadhaar = encrypt_bytes(aadhaar.read())
            doc_req.aadhaar_image.save(aadhaar.name, ContentFile(encrypted_aadhaar), save=False)
        doc_req.status = 'SUBMITTED'
        doc_req.save()
        return Response(DocumentRequestSerializer(doc_req).data)


class DocumentPANView(APIView):
    def get(self, request, pk):
        doc_req = get_object_or_404(DocumentRequest, pk=pk)
        if not doc_req.pan_image:
            raise Http404
        with doc_req.pan_image.open('rb') as f:
            encrypted = f.read()
        data = decrypt_bytes(encrypted)
        mime, _ = guess_type(doc_req.pan_image.name)
        return HttpResponse(data, content_type=mime or 'application/octet-stream')


class DocumentAadhaarView(APIView):
    def get(self, request, pk):
        doc_req = get_object_or_404(DocumentRequest, pk=pk)
        if not doc_req.aadhaar_image:
            raise Http404
        with doc_req.aadhaar_image.open('rb') as f:
            encrypted = f.read()
        data = decrypt_bytes(encrypted)
        mime, _ = guess_type(doc_req.aadhaar_image.name)
        return HttpResponse(data, content_type=mime or 'application/octet-stream')
