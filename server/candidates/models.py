from django.db import models

class Candidate(models.Model):
    name = models.CharField(max_length=255, null=True)
    email = models.CharField(max_length=255, null=True)
    phone = models.CharField(max_length=50, null=True)
    resume_file = models.FileField(upload_to='resumes/')
    skills = models.TextField()
    confidence_score = models.FloatField(null=True, default=0.0)
    extraction_status = models.CharField(max_length=20, choices=[('PENDING','PENDING'),('COMPLETED','COMPLETED'),('FAILED','FAILED')], default='PENDING')
    education = models.TextField(null=True, blank=True)
    company = models.CharField(max_length=255, null=True, blank=True)
    designation = models.CharField(max_length=255, null=True, blank=True)

class DocumentRequest(models.Model):
    candidate = models.ForeignKey(Candidate, on_delete=models.CASCADE)
    email_content_log = models.TextField()
    pan_image = models.ImageField(upload_to='docs/', null=True)
    aadhaar_image = models.ImageField(upload_to='docs/', null=True)
    status = models.CharField(max_length=20, choices=[('REQUESTED','REQUESTED'),('SUBMITTED','SUBMITTED')], default='REQUESTED')
    upload_link = models.CharField(max_length=255, null=True, blank=True)
    token = models.CharField(max_length=64, unique=True, null=True, blank=True)
    expires_at = models.DateTimeField(null=True, blank=True)
