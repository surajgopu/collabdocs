from django.urls import path
from docs import views

urlpatterns = [
    path('', views.index),
    path('api/session/', views.session),
    path('api/register/', views.register),
    path('api/documents/', views.documents),
    path('api/documents/import/', views.upload),
    path('api/documents/<int:pk>/', views.detail),
    path('api/documents/<int:pk>/share/', views.share),
]