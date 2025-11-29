# Routes module
from . import auth
from . import payments
from . import webhooks
from . import events
from . import jobs
from . import admin
from . import notifications
from . import alumni
from . import applications
from . import analytics
from . import announcements
from . import donations
from . import donations_admin
from . import profile
from . import faculty
from . import content
from . import faculty_admin
from . import faculty_dashboard
from . import faculty_events
from . import faculty_jobs
from . import faculty_announcements
from . import faculty_activity

__all__ = [
    'auth',
    'payments',
    'webhooks',
    'events',
    'jobs',
    'admin',
    'notifications',
    'alumni',
    'applications',
    'analytics',
    'announcements',
    'donations',
    'donations_admin',
    'profile',
    'faculty',
    'content',
    'faculty_admin',
    'faculty_dashboard',
    'faculty_events',
    'faculty_jobs',
    'faculty_announcements',
    'faculty_activity',
]
