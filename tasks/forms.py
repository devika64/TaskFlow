from django import forms
from .models import Task

class TaskForm(forms.ModelForm):
    class Meta:
        model = Task
        fields = ['title', 'description', 'due_date', 'priority']
        widgets = {
            'title': forms.TextInput(attrs={
                'class': 'form-input',
                'placeholder': 'e.g. Complete Django Assignment',
                'required': True,
                'id': 'task-title-input'
            }),
            'description': forms.Textarea(attrs={
                'class': 'form-textarea',
                'placeholder': 'Enter task details...',
                'rows': 3,
                'id': 'task-description-input'
            }),
            'due_date': forms.DateInput(attrs={
                'class': 'form-input',
                'type': 'date',
                'id': 'task-duedate-input'
            }),
            'priority': forms.Select(attrs={
                'class': 'form-select',
                'id': 'task-priority-input'
            }),
        }
