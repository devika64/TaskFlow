from django.shortcuts import render, get_object_or_404
from django.http import JsonResponse
from django.views.decorators.http import require_POST, require_GET
from .models import Task
from .forms import TaskForm
import json

def get_stats_data():
    total = Task.objects.count()
    completed = Task.objects.filter(is_completed=True).count()
    pending = total - completed
    rate = round((completed / total * 100), 1) if total > 0 else 0
    return {
        'total': total,
        'completed': completed,
        'pending': pending,
        'rate': rate
    }

def task_list(request):
    tasks = Task.objects.all()
    form = TaskForm()
    stats = get_stats_data()
    return render(request, 'tasks/task_list.html', {
        'tasks': tasks,
        'form': form,
        'stats': stats
    })

@require_POST
def task_create_ajax(request):
    if request.content_type == 'application/json':
        try:
            data = json.loads(request.body)
            form = TaskForm(data)
        except json.JSONDecodeError:
            return JsonResponse({'status': 'error', 'errors': 'Invalid JSON format'}, status=400)
    else:
        form = TaskForm(request.POST)

    if form.is_valid():
        task = form.save()
        return JsonResponse({
            'status': 'success',
            'message': 'Task created successfully!',
            'task': task.to_dict(),
            'stats': get_stats_data()
        })
    else:
        return JsonResponse({
            'status': 'error',
            'errors': form.errors.as_json()
        }, status=400)

@require_GET
def task_detail_ajax(request, pk):
    task = get_object_or_404(Task, pk=pk)
    return JsonResponse({
        'status': 'success',
        'task': task.to_dict()
    })

@require_POST
def task_complete_ajax(request, pk):
    task = get_object_or_404(Task, pk=pk)
    task.is_completed = not task.is_completed
    task.save()
    return JsonResponse({
        'status': 'success',
        'message': f"Task marked as {'completed' if task.is_completed else 'pending'}.",
        'task': task.to_dict(),
        'stats': get_stats_data()
    })

@require_POST
def task_delete_ajax(request, pk):
    task = get_object_or_404(Task, pk=pk)
    task_id = task.id
    task.delete()
    return JsonResponse({
        'status': 'success',
        'message': 'Task deleted successfully!',
        'id': task_id,
        'stats': get_stats_data()
    })
