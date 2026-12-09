import unittest
import json
from app import app, INITIAL_EVENTS

class TestTicketBookingBackend(unittest.TestCase):
    def setUp(self):
        self.app = app.test_client()
        self.app.testing = True
        self.app.post('/api/reset')

    def test_get_events(self):
        response = self.app.get('/api/events')
        data = json.loads(response.data)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(data['status'], 'success')
        self.assertEqual(len(data['events']), len(INITIAL_EVENTS))

    def test_student_registration_success(self):
        payload = {
            "name": "Marie Curie",
            "email": "marie.curie@univ.edu",
            "password": "radium_pass",
            "department": "Physics & Chemistry",
            "category": "Student",
            "roll_number": "2026-PHY-01"
        }
        response = self.app.post('/api/register', data=json.dumps(payload), content_type='application/json')
        data = json.loads(response.data)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(data['status'], 'success')
        self.assertEqual(data['user']['email'], 'marie.curie@univ.edu')
        self.assertEqual(data['user']['role'], 'student')

    def test_student_registration_duplicate_email(self):
        payload = {
            "name": "Ada Lovelace Duplicate",
            "email": "ada.lovelace@univ.edu", # Already in INITIAL_USERS
            "password": "password123",
            "department": "IT"
        }
        response = self.app.post('/api/register', data=json.dumps(payload), content_type='application/json')
        data = json.loads(response.data)
        self.assertEqual(response.status_code, 400)
        self.assertEqual(data['status'], 'error')

    def test_student_login_success(self):
        payload = {
            "email": "ada.lovelace@univ.edu",
            "password": "student123"
        }
        response = self.app.post('/api/student-login', data=json.dumps(payload), content_type='application/json')
        data = json.loads(response.data)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(data['status'], 'success')
        self.assertEqual(data['user']['name'], 'Ada Lovelace')

    def test_get_user_bookings(self):
        response = self.app.get('/api/user/bookings?email=ada.lovelace@univ.edu')
        data = json.loads(response.data)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(data['status'], 'success')
        self.assertEqual(len(data['bookings']), 1)
        self.assertEqual(data['bookings'][0]['user_name'], 'Ada Lovelace')

    def test_admin_login_success(self):
        payload = {"username": "admin@campus.edu", "password": "admin123"}
        response = self.app.post('/api/login', data=json.dumps(payload), content_type='application/json')
        data = json.loads(response.data)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(data['status'], 'success')
        self.assertEqual(data['user']['role'], 'admin')

    def test_successful_booking(self):
        payload = {
            "eventId": 1,
            "name": "Dr. Sarah Connor",
            "email": "sarah.connor@univ.edu",
            "department": "Computer Science",
            "category": "Faculty",
            "tickets": 3
        }
        response = self.app.post('/api/book', data=json.dumps(payload), content_type='application/json')
        data = json.loads(response.data)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(data['status'], 'success')

if __name__ == '__main__':
    unittest.main()
