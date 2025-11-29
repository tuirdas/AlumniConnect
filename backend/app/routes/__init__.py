# Routes module - Import all route modules to make them accessible
from . import (
    auth, payments, webhooks, events, jobs, admin, notifications,
    alumni, applications, analytics, announcements, donations,
    donations_admin, profile, faculty, content, faculty_admin,
    faculty_dashboard, faculty_events, faculty_jobs, faculty_announcements,
    faculty_activity, faculty_newsletters, faculty_achievements
)

__all__ = [
    'auth', 'payments', 'webhooks', 'events', 'jobs', 'admin', 'notifications',
    'alumni', 'applications', 'analytics', 'announcements', 'donations',
    'donations_admin', 'profile', 'faculty', 'content', 'faculty_admin',
    'faculty_dashboard', 'faculty_events', 'faculty_jobs', 'faculty_announcements',
    'faculty_activity', 'faculty_newsletters', 'faculty_achievements'
]
