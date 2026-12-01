import { useNavigate } from 'react-router-dom';
import { ApplicationModal } from '../components/ApplicationModal';
import { StudentPortalModal } from '../components/StudentPortalModal';

export function AdmissionApplicationPage() {
  const navigate = useNavigate();
  return <ApplicationModal isOpen onClose={() => navigate('/admissions')} />;
}

export function StudentResultsPage() {
  const navigate = useNavigate();
  return <StudentPortalModal isOpen onClose={() => navigate('/')} />;
}
