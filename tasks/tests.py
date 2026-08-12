from django.test import TestCase, Client
from django.urls import reverse
from .models import Task
import json

class TaskModelTests(TestCase):
    def test_create_task(self):
        task = Task.objects.create(
            title="Complete Assignment",
            description="Finish Django AJAX application",
            due_date="2026-08-20",
            priority="high"
        )
        self.assertEqual(task.title, "Complete Assignment")
        self.assertFalse(task.is_completed)
        self.assertEqual(str(task), "Complete Assignment")

    def test_to_dict_serialization(self):
        task = Task.objects.create(title="Test Serialization")
        data = task.to_dict()
        self.assertEqual(data['id'], task.id)
        self.assertEqual(data['title'], "Test Serialization")
        self.assertFalse(data['is_completed'])

class TaskViewTests(TestCase):
    def setUp(self):
        self.client = Client()
        self.task = Task.objects.create(
            title="Initial Task",
            description="Sample Task Description",
            due_date="2026-08-15"
        )

    def test_task_list_page_status_200(self):
        response = self.client.get(reverse('task_list'))
        self.assertEqual(response.status_code, 200)
        self.assertTemplateUsed(response, 'tasks/task_list.html')
        self.assertIn('tasks', response.context)
        self.assertIn('stats', response.context)

    def test_ajax_task_create(self):
        response = self.client.post(
            reverse('task_create_ajax'),
            {
                'title': 'New AJAX Task',
                'description': 'Created via AJAX request',
                'due_date': '2026-08-25',
                'priority': 'medium'
            },
            HTTP_X_REQUESTED_WITH='XMLHttpRequest'
        )
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data['status'], 'success')
        self.assertEqual(data['task']['title'], 'New AJAX Task')
        self.assertTrue(Task.objects.filter(title='New AJAX Task').exists())

    def test_ajax_task_detail(self):
        response = self.client.get(reverse('task_detail_ajax', args=[self.task.id]))
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data['status'], 'success')
        self.assertEqual(data['task']['title'], 'Initial Task')

    def test_ajax_task_toggle_complete(self):
        self.assertFalse(self.task.is_completed)
        response = self.client.post(reverse('task_complete_ajax', args=[self.task.id]))
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data['status'], 'success')
        self.assertTrue(data['task']['is_completed'])
        
        self.task.refresh_from_db()
        self.assertTrue(self.task.is_completed)

    def test_ajax_task_delete(self):
        task_id = self.task.id
        response = self.client.post(reverse('task_delete_ajax', args=[task_id]))
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data['status'], 'success')
        self.assertFalse(Task.objects.filter(id=task_id).exists())
