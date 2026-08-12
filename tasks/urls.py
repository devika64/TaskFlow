from django.urls import path
from . import views

urlpatterns = [
    path('', views.task_list, name='task_list'),
    path('task/create/', views.task_create_ajax, name='task_create_ajax'),
    path('task/<int:pk>/', views.task_detail_ajax, name='task_detail_ajax'),
    path('complete/<int:pk>/', views.task_complete_ajax, name='task_complete_ajax'),
    path('delete/<int:pk>/', views.task_delete_ajax, name='task_delete_ajax'),
]
