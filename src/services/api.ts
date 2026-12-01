import { supabase } from './supabase';

function throwIfError(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}

function validateText(value: unknown, label: string, min: number, max: number) {
  if (typeof value !== 'string' || value.trim().length < min || value.trim().length > max) {
    throw new Error(`${label} must be between ${min} and ${max} characters.`);
  }
}

export interface CheckResultResponse {
  success: boolean;
  student: {
    admissionNo: string;
    studentName: string;
    classGrade: string;
    gender: string;
    guardianName?: string;
  };
  result: {
    term: string;
    session: string;
    attendance: string;
    position: string;
    averageScore: number;
    principalRemark: string;
    promotionStatus?: string;
    grades: Array<{
      subject: string;
      caScore: number;
      examScore: number;
      total: number;
      grade: string;
      remark: string;
    }>;
  };
}

async function findStudentIdByAdmissionNo(admissionNo: string) {
  const normalizedAdmissionNo = admissionNo.trim().toUpperCase();
  validateText(normalizedAdmissionNo, 'Admission number', 4, 40);
  const { data: student, error } = await supabase
    .from('students')
    .select('id')
    .eq('admission_no', normalizedAdmissionNo)
    .single();
  throwIfError(error);
  if (!student) throw new Error('No student was found for that admission number.');
  return student.id;
}

export const api = {
  // 1. Results API
  async checkResult(admissionNo: string, pin: string, term?: string, session?: string): Promise<CheckResultResponse> {
    validateText(admissionNo, 'Admission number', 4, 40);
    if (!/^\d{12}$/.test(pin.replace(/[\s-]/g, ''))) throw new Error('Enter the 12-digit student PIN.');
    const { data, error } = await supabase.rpc('check_student_result', {
      p_admission_no: admissionNo.trim(),
      p_pin: pin.trim(),
      p_term: term || null,
      p_session: session || null,
    });
    throwIfError(error);
    if (!data) throw new Error('No result found for those credentials.');
    return data as CheckResultResponse;
  },

  async getAllResults() {
    const { data, error } = await supabase.from('student_results').select('*,student:students!student_results_student_id_fkey(admission_no,full_name,class_grade)').order('created_at', { ascending: false });
    throwIfError(error);
    return data ?? [];
  },

  async createResult(resultPayload: any) {
    const admissionNo = String(resultPayload.admissionNo ?? resultPayload.admission_no ?? '').trim().toUpperCase();
    const grades = resultPayload.grades;
    validateText(admissionNo, 'Admission number', 4, 40);
    validateText(String(resultPayload.term ?? ''), 'Term', 3, 60);
    validateText(String(resultPayload.session ?? ''), 'Session', 4, 30);
    if (!Array.isArray(grades) || grades.length === 0 || grades.length > 30) throw new Error('Add between 1 and 30 subject grades.');
    const averageScore = Number(resultPayload.averageScore ?? resultPayload.average_score);
    if (!Number.isFinite(averageScore) || averageScore < 0 || averageScore > 100) throw new Error('Average score must be between 0 and 100.');
    const { data: student, error: studentError } = await supabase.from('students').select('id').eq('admission_no', admissionNo).single();
    throwIfError(studentError);
    if (!student) throw new Error('No student was found for that admission number.');
    const { data, error } = await supabase.from('student_results').insert({
      student_id: student.id,
      term: String(resultPayload.term).trim(),
      session: String(resultPayload.session).trim(),
      attendance: String(resultPayload.attendance ?? '').trim(),
      position: String(resultPayload.position ?? '').trim(),
      average_score: averageScore,
      principal_remark: String(resultPayload.principalRemark ?? resultPayload.principal_remark ?? '').trim(),
      promotion_status: String(resultPayload.promotionStatus ?? resultPayload.promotion_status ?? '').trim() || null,
      grades,
    }).select().single();
    throwIfError(error);
    return data;
  },

  async deleteResult(id: number) {
    const { error } = await supabase.from('student_results').delete().eq('id', id);
    throwIfError(error);
    return { success: true };
  },

  // 2. Students API
  async getStudents(search?: string, classGrade?: string, status?: string) {
    const buildQuery = () => {
      let query = supabase.from('students').select('id,admission_no,full_name,class_grade,gender,dob,state_of_origin,lga,guardian_name,guardian_phone,guardian_email,enrollment_type,status').order('full_name');
      if (classGrade && classGrade !== 'All') query = query.eq('class_grade', classGrade);
      if (status && status !== 'All') query = query.eq('status', status);
      return query;
    };
    const normalizedSearch = search?.trim();
    const requests = normalizedSearch
      ? [
          buildQuery().ilike('full_name', `%${normalizedSearch}%`),
          buildQuery().eq('admission_no', normalizedSearch.toUpperCase()),
        ]
      : [buildQuery()];
    const results = await Promise.all(requests);
    results.forEach(({ error }) => throwIfError(error));
    return Array.from(new Map(results.flatMap(({ data }) => data ?? []).map(student => [student.id, student])).values());
  },

  async enrollStudent(studentData: any) {
    const fullName = String(studentData.full_name ?? studentData.fullName ?? '').trim();
    const classGrade = String(studentData.class_grade ?? studentData.classGrade ?? '').trim();
    validateText(fullName, 'Student name', 2, 160);
    validateText(classGrade, 'Class', 2, 120);
    const random = crypto.getRandomValues(new Uint32Array(5));
    const admissionNo = String(studentData.admission_no ?? studentData.admissionNo ?? `HRA/${new Date().getFullYear()}/${Array.from(random.slice(0, 2), value => (value % 1000).toString().padStart(3, '0')).join('')}`).trim().toUpperCase();
    const pin = String(studentData.pin ?? Array.from(random.slice(2), value => (value % 10000).toString().padStart(4, '0')).join(''));
    const { data, error } = await supabase.rpc('create_student_with_pin', {
      p_admission_no: admissionNo,
      p_pin: pin,
      p_full_name: fullName,
      p_class_grade: classGrade,
      p_gender: String(studentData.gender ?? 'Male'),
      p_dob: studentData.dob || null,
      p_state_of_origin: String(studentData.state_of_origin ?? studentData.stateOfOrigin ?? ''),
      p_lga: String(studentData.lga ?? ''),
      p_guardian_name: String(studentData.guardian_name ?? studentData.guardianName ?? ''),
      p_guardian_phone: String(studentData.guardian_phone ?? studentData.guardianPhone ?? ''),
      p_guardian_email: String(studentData.guardian_email ?? studentData.guardianEmail ?? ''),
      p_enrollment_type: String(studentData.enrollment_type ?? studentData.enrollmentType ?? 'Day Scholar'),
    });
    throwIfError(error);
    return { id: data, admissionNo, pin };
  },

  async regenerateStudentPin(id: number) {
    const raw = crypto.getRandomValues(new Uint32Array(3));
    const pin = Array.from(raw, value => String(value % 10000).padStart(4, '0')).join('');
    const { error } = await supabase.rpc('rotate_student_pin', { p_student_id: id, p_pin: pin });
    throwIfError(error);
    return { pin };
  },

  async deleteStudent(id: number) {
    const { error } = await supabase.from('students').delete().eq('id', id);
    throwIfError(error);
    return { success: true };
  },

  // 3. Staff & Faculty API
  async getStaff(department?: string) {
    let query = supabase.from('staff').select('id,staff_id,full_name,role,department,qualification,phone,email,status,date_joined').order('full_name');
    if (department && department !== 'All') query = query.eq('department', department);
    const { data, error } = await query;
    throwIfError(error);
    return data ?? [];
  },

  async addStaff(staffData: any) {
    const staff_id = String(staffData.staff_id ?? staffData.staffId ?? '').trim();
    const full_name = String(staffData.full_name ?? staffData.fullName ?? '').trim();
    validateText(staff_id, 'Staff ID', 2, 40);
    validateText(full_name, 'Staff name', 2, 160);
    const values = {
      staff_id,
      full_name,
      role: String(staffData.role ?? '').trim(),
      department: String(staffData.department ?? '').trim(),
      qualification: String(staffData.qualification ?? '').trim(),
      phone: String(staffData.phone ?? '').trim(),
      email: String(staffData.email ?? '').trim().toLowerCase(),
      status: String(staffData.status ?? 'Active'),
      date_joined: staffData.date_joined ?? staffData.dateJoined ?? new Date().toISOString().slice(0, 10),
    };
    const { data, error } = await supabase.from('staff').insert(values).select().single();
    throwIfError(error);
    return data;
  },

  // 4. Academics (Classes & Subjects) API
  async getClasses() {
    const { data, error } = await supabase.from('academic_classes').select('*').order('name');
    throwIfError(error);
    return data ?? [];
  },

  async getSubjects(department?: string) {
    let query = supabase.from('subjects').select('*').order('title');
    if (department && department !== 'All') query = query.eq('department', department);
    const { data, error } = await query;
    throwIfError(error);
    return data ?? [];
  },

  // 5. Fees & Bursary API
  async getFeeSchedules() {
    const { data, error } = await supabase.from('fee_schedules').select('*').order('class_level');
    throwIfError(error);
    return data ?? [];
  },

  async getFeePayments(search?: string, status?: string) {
    let query = supabase.from('fee_payments').select('id,receipt_no,student_id,term,session,amount_paid,payment_method,transaction_ref,status,created_at,student:students!fee_payments_student_id_fkey(admission_no,full_name,class_grade)').order('created_at', { ascending: false });
    if (status && status !== 'All') query = query.eq('status', status);
    if (search?.trim()) query = query.ilike('receipt_no', `%${search.trim()}%`);
    const { data, error } = await query;
    throwIfError(error);
    return (data ?? []).map((payment: any) => ({
      ...payment,
      admission_no: payment.student?.admission_no ?? '',
      student_name: payment.student?.full_name ?? '',
      class_level: payment.student?.class_grade ?? '',
    }));
  },

  async recordFeePayment(paymentData: any) {
    const admissionNo = String(paymentData.admissionNo ?? '').trim().toUpperCase();
    const amountPaid = Number(paymentData.amountPaid);
    validateText(admissionNo, 'Admission number', 4, 40);
    if (!Number.isFinite(amountPaid) || amountPaid <= 0 || amountPaid > 100_000_000) throw new Error('Enter a valid payment amount.');
    const { data: student, error: studentError } = await supabase.from('students').select('id').eq('admission_no', admissionNo).eq('status', 'Enrolled').single();
    throwIfError(studentError);
    if (!student) throw new Error('No enrolled student was found for that admission number.');
    const receiptBytes = crypto.getRandomValues(new Uint8Array(6));
    const receiptCode = Array.from(receiptBytes, value => value.toString(16).padStart(2, '0')).join('').toUpperCase();
    const { data, error } = await supabase.from('fee_payments').insert({
      receipt_no: `HRA-${new Date().getFullYear()}-${receiptCode}`,
      student_id: student.id,
      term: String(paymentData.term ?? 'First Term'),
      session: String(paymentData.session ?? ''),
      amount_paid: amountPaid,
      payment_method: String(paymentData.paymentMethod ?? 'Bank Transfer'),
      transaction_ref: String(paymentData.transactionRef ?? '').trim() || null,
      status: 'Verified',
    }).select('id,receipt_no,status').single();
    throwIfError(error);
    if (!data) throw new Error('The payment was not recorded. Please try again.');
    return data;
  },

  // 6. Admissions API
  async submitApplication(applicationData: any) {
    const firstName = String(applicationData.studentFirstName ?? applicationData.first_name ?? '').trim();
    const lastName = String(applicationData.studentLastName ?? applicationData.last_name ?? '').trim();
    const values = {
      first_name: firstName,
      last_name: lastName,
      gender: String(applicationData.gender ?? '').trim(),
      dob: String(applicationData.dob ?? ''),
      class_applied: String(applicationData.classApplied ?? applicationData.class_applied ?? '').trim(),
      enrollment_type: String(applicationData.enrollmentType ?? applicationData.enrollment_type ?? '').trim(),
      state_of_origin: String(applicationData.stateOfOrigin ?? applicationData.state_of_origin ?? '').trim(),
      lga: String(applicationData.lga ?? '').trim(),
      parent_name: String(applicationData.parentName ?? applicationData.parent_name ?? '').trim(),
      parent_phone: String(applicationData.parentPhone ?? applicationData.parent_phone ?? '').trim(),
      parent_email: String(applicationData.parentEmail ?? applicationData.parent_email ?? '').trim().toLowerCase(),
      parent_address: String(applicationData.parentAddress ?? applicationData.parent_address ?? '').trim(),
      previous_school: String(applicationData.previousSchool ?? applicationData.previous_school ?? '').trim(),
      last_class_passed: String(applicationData.lastClassPassed ?? applicationData.last_class_passed ?? '').trim(),
      medical_notes: String(applicationData.medicalNotes ?? applicationData.medical_notes ?? '').trim(),
      status: 'Pending Review',
    };
    validateText(values.first_name, 'First name', 1, 80);
    validateText(values.last_name, 'Last name', 1, 80);
    validateText(values.gender, 'Gender', 1, 40);
    validateText(values.class_applied, 'Class applied for', 1, 120);
    validateText(values.enrollment_type, 'Enrollment type', 1, 80);
    validateText(values.state_of_origin, 'State of origin', 1, 120);
    validateText(values.lga, 'Local government area', 1, 120);
    validateText(values.parent_name, 'Parent name', 2, 120);
    validateText(values.parent_phone, 'Phone number', 7, 30);
    validateText(values.parent_email, 'Email', 3, 254);
    validateText(values.parent_address, 'Address', 5, 500);
    validateText(values.previous_school, 'Previous school', 1, 200);
    if (values.last_class_passed.length > 120) throw new Error('Last class passed must be 120 characters or fewer.');
    if (values.medical_notes.length > 1000) throw new Error('Medical notes must be 1,000 characters or fewer.');
    if (!['Male', 'Female'].includes(values.gender)) throw new Error('Choose a valid gender.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.parent_email)) throw new Error('Enter a valid parent email address.');
    if (!values.dob || Number.isNaN(Date.parse(values.dob)) || new Date(values.dob) > new Date()) throw new Error('Enter a valid date of birth in the past.');

    const { data, error } = await supabase.rpc('submit_admission_application', {
      p_first_name: values.first_name,
      p_last_name: values.last_name,
      p_gender: values.gender,
      p_dob: values.dob,
      p_class_applied: values.class_applied,
      p_enrollment_type: values.enrollment_type,
      p_state_of_origin: values.state_of_origin,
      p_lga: values.lga,
      p_parent_name: values.parent_name,
      p_parent_phone: values.parent_phone,
      p_parent_email: values.parent_email,
      p_parent_address: values.parent_address,
      p_previous_school: values.previous_school,
      p_last_class_passed: values.last_class_passed || null,
      p_medical_notes: values.medical_notes || null,
    });
    throwIfError(error);
    if (!data) throw new Error('The application was not saved. Please try again.');
    return { success: true, refNumber: data, message: 'Application submitted successfully.' };
  },

  async getApplications(status?: string, classLevel?: string) {
    let query = supabase.from('admission_applications').select('*').order('created_at', { ascending: false });
    if (status && status !== 'All') query = query.eq('status', status);
    if (classLevel && classLevel !== 'All') query = query.eq('class_applied', classLevel);
    const { data, error } = await query;
    throwIfError(error);
    return data ?? [];
  },

  async updateApplicationStatus(id: number, status: string) {
    if (!['Pending Review', 'Under Review', 'Accepted', 'Rejected'].includes(status)) throw new Error('Choose a valid application status.');
    const { data, error } = await supabase.from('admission_applications').update({ status }).eq('id', id).select().single();
    throwIfError(error);
    return data;
  },

  // 7. Announcements API
  async getAnnouncements(category?: string) {
    let query = supabase.from('announcements').select('id,title,date_text,category,content,badge,urgent,published,created_at').eq('published', true).order('created_at', { ascending: false });
    if (category && category !== 'All') query = query.eq('category', category);
    const { data, error } = await query;
    throwIfError(error);
    return data ?? [];
  },

  async createAnnouncement(announcementData: any) {
    const title = String(announcementData.title ?? '').trim();
    const content = String(announcementData.content ?? '').trim();
    const category = String(announcementData.category ?? 'General').trim();
    validateText(title, 'Title', 3, 180);
    validateText(content, 'Content', 5, 5000);
    const values = {
      title,
      content,
      category,
      date_text: String(announcementData.date_text ?? announcementData.published_at ?? new Date().toISOString().slice(0, 10)),
      badge: String(announcementData.badge ?? announcementData.priority ?? '').slice(0, 60) || null,
      urgent: Boolean(announcementData.urgent ?? announcementData.priority === 'High'),
      published: Boolean(announcementData.published ?? true),
    };
    const { data, error } = await supabase.from('announcements').insert(values).select().single();
    throwIfError(error);
    return data;
  },

  async deleteAnnouncement(id: number) {
    const { error } = await supabase.from('announcements').delete().eq('id', id);
    throwIfError(error);
    return { success: true };
  },

  // 8. Inquiries / Contact API
  async submitInquiry(inquiryData: any) {
    const values = {
      full_name: String(inquiryData.fullName ?? inquiryData.full_name ?? '').trim(),
      email: String(inquiryData.email ?? '').trim().toLowerCase(),
      phone: String(inquiryData.phone ?? '').trim(),
      inquiry_type: String(inquiryData.inquiryType ?? inquiryData.inquiry_type ?? '').trim(),
      message: String(inquiryData.message ?? '').trim(),
      status: 'Unread',
    };
    validateText(values.full_name, 'Name', 2, 120);
    validateText(values.email, 'Email', 3, 254);
    validateText(values.phone, 'Phone number', 7, 30);
    validateText(values.inquiry_type, 'Inquiry type', 2, 120);
    validateText(values.message, 'Message', 2, 4000);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) throw new Error('Enter a valid email address.');

    const { error } = await supabase.from('inquiries').insert(values);
    throwIfError(error);
    return { success: true, message: 'Your inquiry has been received.' };
  },

  async getInquiries() {
    const { data, error } = await supabase.from('inquiries').select('*').order('created_at', { ascending: false });
    throwIfError(error);
    return data ?? [];
  },

  async updateInquiryStatus(id: number, status: string) {
    if (!['Unread', 'In Progress', 'Resolved'].includes(status)) throw new Error('Choose a valid inquiry status.');
    const { data, error } = await supabase.from('inquiries').update({ status }).eq('id', id).select().single();
    throwIfError(error);
    return data;
  },

  // 9. Admin API
  async adminLogin(email: string, password: string) {
    const normalizedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) throw new Error('Enter a valid staff email address.');
    if (password.length < 8) throw new Error('Password must be at least 8 characters.');

    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({ email: normalizedEmail, password });
    if (authError) {
      if (authError.code === 'email_not_confirmed') throw new Error('Confirm your staff email before signing in.');
      if (authError.status === 429) throw new Error('Too many sign-in attempts. Please wait before trying again.');
      if (authError.code === 'invalid_credentials' || authError.status === 400) {
        throw new Error('Invalid email or password.');
      }
      throw new Error('Staff sign-in could not be completed. Please try again later.');
    }
    if (!authData.user) throw new Error('Authentication could not be completed.');

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('id, display_name, role')
      .eq('id', authData.user.id)
      .single();

    const allowedRoles = new Set(['admin', 'bursar', 'teacher', 'registrar']);
    if (profileError || !profile || !allowedRoles.has(String(profile.role).toLowerCase())) {
      await supabase.auth.signOut();
      throw new Error('This account is not authorized for the staff portal. Contact the academy administrator.');
    }

    return {
      success: true,
      admin: {
        id: profile.id,
        username: normalizedEmail,
        email: normalizedEmail,
        fullName: profile.display_name || normalizedEmail,
        role: profile.role,
      },
    };
  },

  async getAdminSession() {
    const { data: { user }, error } = await supabase.auth.getUser();
    throwIfError(error);
    if (!user) return null;

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('id, display_name, role')
      .eq('id', user.id)
      .maybeSingle();
    throwIfError(profileError);

    const allowedRoles = new Set(['admin', 'bursar', 'teacher', 'registrar']);
    if (!profile || !allowedRoles.has(String(profile.role).toLowerCase())) {
      await supabase.auth.signOut();
      return null;
    }

    return {
      id: profile.id,
      username: user.email,
      email: user.email,
      fullName: profile.display_name || user.email,
      role: profile.role,
    };
  },

  async adminLogout() {
    const { error } = await supabase.auth.signOut();
    throwIfError(error);
  },

  async getAdminStats(role: string) {
    const normalizedRole = String(role).toLowerCase();
    const canViewFees = normalizedRole === 'admin' || normalizedRole === 'bursar';
    const canViewStaff = normalizedRole === 'admin';
    const today = new Date().toISOString().slice(0, 10);
    const [students, exams] = await Promise.all([
      supabase.from('students').select('id', { count: 'exact', head: true }).eq('status', 'Enrolled'),
      supabase.from('exam_schedules').select('id', { count: 'exact', head: true }).gte('exam_date', today),
    ]);
    throwIfError(students.error);
    throwIfError(exams.error);

    let activeStaff: number | null = null;
    let totalFeesCollected: number | null = null;
    if (canViewStaff) {
      const { count, error } = await supabase.from('staff').select('id', { count: 'exact', head: true }).eq('status', 'Active');
      throwIfError(error);
      activeStaff = count ?? 0;
    }
    if (canViewFees) {
      const { data, error } = await supabase.from('fee_payments').select('amount_paid').eq('status', 'Verified');
      throwIfError(error);
      totalFeesCollected = (data ?? []).reduce((sum, payment) => sum + Number(payment.amount_paid), 0);
    }

    return {
      activeStudents: students.count ?? 0,
      activeStaff,
      upcomingExams: exams.count ?? 0,
      totalFeesCollected,
    };
  },

  // 10. Attendance API
  async getAttendanceSummary(date = new Date().toISOString().slice(0, 10)) {
    const statuses = ['Present', 'Absent', 'Late'] as const;
    const results = await Promise.all(statuses.map(status =>
      supabase.from('attendance').select('id', { count: 'exact', head: true }).eq('attendance_date', date).eq('status', status),
    ));
    results.forEach(({ error }) => throwIfError(error));
    const [present, absent, late] = results.map(({ count }) => count ?? 0);
    return { date, present, absent, late, total: present + absent + late };
  },

  async getClassAttendance(className: string, date = new Date().toISOString().slice(0, 10)) {
    validateText(className, 'Class', 2, 120);
    const { data, error } = await supabase.from('attendance').select('*')
      .eq('class_name', className).eq('attendance_date', date).order('created_at');
    throwIfError(error);
    return data ?? [];
  },

  async getStudentAttendance(admissionNo: string) {
    const studentId = await findStudentIdByAdmissionNo(admissionNo);
    const { data, error } = await supabase.from('attendance').select('*')
      .eq('student_id', studentId).order('attendance_date', { ascending: false });
    throwIfError(error);
    return data ?? [];
  },

  async markAttendance(payload: any) {
    const studentId = await findStudentIdByAdmissionNo(String(payload.admissionNo ?? payload.admission_no ?? ''));
    const className = String(payload.className ?? payload.class_name ?? '').trim();
    const status = String(payload.status ?? '').trim();
    const date = String(payload.date ?? payload.attendance_date ?? new Date().toISOString().slice(0, 10));
    validateText(className, 'Class', 2, 120);
    if (!['Present', 'Absent', 'Late'].includes(status)) throw new Error('Choose a valid attendance status.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('Enter a valid attendance date.');
    const { data, error } = await supabase.from('attendance').insert({
      student_id: studentId,
      class_name: className,
      attendance_date: date,
      status,
      remarks: String(payload.remarks ?? '').trim() || null,
    }).select().single();
    throwIfError(error);
    return data;
  },

  // 11. Assignments API
  async getAssignments(classGrade?: string, subject?: string, status?: string) {
    let query = supabase.from('assignments').select('*').order('due_date');
    if (classGrade && classGrade !== 'All') query = query.eq('class_grade', classGrade);
    if (subject && subject !== 'All') query = query.eq('subject', subject);
    if (status && status !== 'All') query = query.eq('status', status);
    const { data, error } = await query;
    throwIfError(error);
    return data ?? [];
  },

  async getAssignmentById(id: number) {
    const { data, error } = await supabase.from('assignments').select('*').eq('id', id).single();
    throwIfError(error);
    return data;
  },

  async createAssignment(assignmentData: any) {
    const title = String(assignmentData.title ?? '').trim();
    const subject = String(assignmentData.subject ?? '').trim();
    const classGrade = String(assignmentData.classGrade ?? assignmentData.class_grade ?? '').trim();
    const dueDate = String(assignmentData.dueDate ?? assignmentData.due_date ?? '');
    const instructions = String(assignmentData.instructions ?? '').trim();
    const maxScore = Number(assignmentData.maxScore ?? assignmentData.max_score ?? 20);
    validateText(title, 'Title', 3, 180);
    validateText(subject, 'Subject', 2, 120);
    validateText(classGrade, 'Class', 2, 120);
    validateText(instructions, 'Instructions', 1, 5000);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) throw new Error('Enter a valid assignment due date.');
    if (!Number.isInteger(maxScore) || maxScore < 1 || maxScore > 1000) throw new Error('Maximum score must be between 1 and 1000.');
    const { data, error } = await supabase.from('assignments').insert({
      title, subject, class_grade: classGrade, due_date: dueDate, instructions, max_score: maxScore,
      attachments_url: String(assignmentData.attachmentsUrl ?? assignmentData.attachments_url ?? '').trim() || null,
      status: String(assignmentData.status ?? 'Active'),
    }).select().single();
    throwIfError(error);
    return data;
  },

  async submitAssignment(id: number, payload: { admissionNo: string; submissionText: string }) {
    const submissionText = String(payload.submissionText ?? '').trim();
    validateText(submissionText, 'Submission', 1, 10000);
    const studentId = await findStudentIdByAdmissionNo(payload.admissionNo);
    const { data: assignment, error: assignmentError } = await supabase.from('assignments')
      .select('id,status,due_date').eq('id', id).single();
    throwIfError(assignmentError);
    if (!assignment) throw new Error('Assignment not found.');
    if (assignment.status !== 'Active' || assignment.due_date < new Date().toISOString().slice(0, 10)) {
      throw new Error('This assignment is no longer accepting submissions.');
    }
    const { data, error } = await supabase.from('assignment_submissions').insert({
      assignment_id: id, student_id: studentId, submission_text: submissionText,
    }).select().single();
    throwIfError(error);
    return data;
  },

  async gradeAssignmentSubmission(submissionId: number, payload: { score: number; teacherFeedback?: string; gradedBy?: string }) {
    const score = Number(payload.score);
    if (!Number.isFinite(score) || score < 0) throw new Error('Enter a valid score.');
    const { data: submission, error: submissionError } = await supabase.from('assignment_submissions')
      .select('assignment_id').eq('id', submissionId).single();
    throwIfError(submissionError);
    if (!submission) throw new Error('Assignment submission not found.');
    const { data: assignment, error: assignmentError } = await supabase.from('assignments')
      .select('max_score').eq('id', submission.assignment_id).single();
    throwIfError(assignmentError);
    if (!assignment) throw new Error('Assignment not found.');
    if (score > assignment.max_score) throw new Error(`Score cannot exceed ${assignment.max_score}.`);
    const { data, error } = await supabase.from('assignment_submissions').update({
      score, teacher_feedback: String(payload.teacherFeedback ?? '').trim() || null, status: 'Graded',
    }).eq('id', submissionId).select().single();
    throwIfError(error);
    return data;
  },

  async getStudentAssignments(admissionNo: string) {
    const studentId = await findStudentIdByAdmissionNo(admissionNo);
    const { data, error } = await supabase.from('assignment_submissions')
      .select('*,assignment:assignments(*)').eq('student_id', studentId).order('submission_date', { ascending: false });
    throwIfError(error);
    return data ?? [];
  },

  // 12. CBT Online Testing API
  async getCbtExams() {
    const { data, error } = await supabase.from('cbt_exams')
      .select('id,title,subject,target_class,duration_minutes,total_questions,pass_percentage,is_active,instructions,created_at')
      .order('created_at', { ascending: false });
    throwIfError(error);
    return data ?? [];
  },

  async startCbtExam(id: number) {
    const { data: exam, error: examError } = await supabase.from('cbt_exams').select('*').eq('id', id).single();
    throwIfError(examError);
    if (!exam.is_active) throw new Error('This exam is not currently available.');
    const { data: questions, error } = await supabase.from('cbt_questions')
      .select('id,exam_id,question_text,option_a,option_b,option_c,option_d')
      .eq('exam_id', id).order('id');
    throwIfError(error);
    return { ...exam, questions: questions ?? [] };
  },

  async submitCbtExam(id: number, payload: { admissionNo: string; answers: Record<number, string> }) {
    const studentId = await findStudentIdByAdmissionNo(payload.admissionNo);
    const { data: exam, error: examError } = await supabase.from('cbt_exams')
      .select('id,total_questions,pass_percentage,is_active').eq('id', id).single();
    throwIfError(examError);
    if (!exam) throw new Error('Exam not found.');
    if (!exam.is_active) throw new Error('This exam is not currently available.');
    const { data: questions, error: questionsError } = await supabase.from('cbt_questions')
      .select('id,correct_option').eq('exam_id', id);
    throwIfError(questionsError);
    if (!questions?.length) throw new Error('This exam does not have any questions.');
    const score = questions.reduce((total, question) =>
      total + (String(payload.answers[question.id] ?? '').toUpperCase() === String(question.correct_option).toUpperCase() ? 1 : 0), 0);
    const percentage = Math.round((score / questions.length) * 10000) / 100;
    const { data, error } = await supabase.from('cbt_attempts').insert({
      exam_id: id, student_id: studentId, score, total_questions: questions.length,
      percentage, passed: percentage >= Number(exam.pass_percentage),
    }).select().single();
    throwIfError(error);
    return data;
  },

  async getStudentCbtAttempts(admissionNo: string) {
    const studentId = await findStudentIdByAdmissionNo(admissionNo);
    const { data, error } = await supabase.from('cbt_attempts').select('*')
      .eq('student_id', studentId).order('completed_at', { ascending: false });
    throwIfError(error);
    return data ?? [];
  },

  // 13. Timetable API
  async getClassTimetable(className: string) {
    const { data, error } = await supabase.from('timetables').select('*')
      .eq('class_name', className).order('day_of_week').order('period_number');
    throwIfError(error);
    return data ?? [];
  },

  async getExamSchedules(filters?: { session?: string; term?: string; examType?: string; classGrade?: string }) {
    let query = supabase.from('exam_schedules').select('*').order('exam_date');
    if (filters?.session) query = query.eq('session', filters.session);
    if (filters?.term) query = query.eq('term', filters.term);
    if (filters?.examType) query = query.eq('exam_type', filters.examType);
    if (filters?.classGrade) query = query.eq('class_grade', filters.classGrade);
    const { data, error } = await query;
    throwIfError(error);
    return data ?? [];
  },

  // 14. Hostels API
  async getHostels() {
    const { data, error } = await supabase.from('hostels').select('*').order('name');
    throwIfError(error);
    return data ?? [];
  },

  async getHostelAllocations(hostelId: number) {
    const { data, error } = await supabase.from('hostel_allocations').select('*')
      .eq('hostel_id', hostelId).order('allocated_at', { ascending: false });
    throwIfError(error);
    return data ?? [];
  },

  async allocateHostelBed(payload: { hostelId: number; admissionNo: string; roomNo: string; bedNo: string; session?: string }) {
    const studentId = await findStudentIdByAdmissionNo(payload.admissionNo);
    validateText(payload.roomNo, 'Room number', 1, 80);
    validateText(payload.bedNo, 'Bed number', 1, 80);
    validateText(payload.session ?? '', 'Session', 4, 30);
    const { data, error } = await supabase.from('hostel_allocations').insert({
      hostel_id: payload.hostelId, student_id: studentId, room_no: payload.roomNo.trim(),
      bed_no: payload.bedNo.trim(), session: payload.session, status: 'Occupied',
    }).select().single();
    throwIfError(error);
    return data;
  },

  // 15. Audit Logs API
  async getAuditLogs(limit = 100, module?: string) {
    const requestedLimit = Number.isFinite(limit) ? Math.trunc(limit) : 100;
    const safeLimit = Math.min(Math.max(requestedLimit, 1), 500);
    let query = supabase.from('audit_logs').select('*').order('created_at', { ascending: false }).limit(safeLimit);
    if (module?.trim()) query = query.eq('module', module.trim());
    const { data, error } = await query;
    throwIfError(error);
    return data ?? [];
  },
};
