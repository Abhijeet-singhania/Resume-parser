from django.urls import path
from .views import CandidateUploadView, CandidateListView, CandidateDetailView, RequestDocsView, SubmitDocsView, DocumentRequestDetailView, CandidateDocsView, DocumentRequestByTokenView, SubmitDocsByTokenView, DocumentPANView, DocumentAadhaarView

urlpatterns = [
    path('upload/', CandidateUploadView.as_view()),
    path('', CandidateListView.as_view()),
    path('<int:pk>/', CandidateDetailView.as_view()),
    path('<int:pk>/request-docs/', RequestDocsView.as_view()),
    path('<int:pk>/submit-docs/', SubmitDocsView.as_view()),
    path('<int:pk>/docs/', CandidateDocsView.as_view()),
    path('doc-requests/<int:pk>/', DocumentRequestDetailView.as_view()),
    path('doc-requests/token/<str:token>/', DocumentRequestByTokenView.as_view()),
    path('doc-requests/token/<str:token>/submit/', SubmitDocsByTokenView.as_view()),
    path('doc-requests/<int:pk>/pan/', DocumentPANView.as_view()),
    path('doc-requests/<int:pk>/aadhaar/', DocumentAadhaarView.as_view()),
]
