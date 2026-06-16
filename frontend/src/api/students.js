import api from './axios.js';

/**
 * Convert a plain student object (+ optional photo File) into FormData so the
 * backend (multer) can parse it. Only appends defined fields.
 */
const toFormData = (data) => {
  const fd = new FormData();
  const fields = ['name', 'course', 'year', 'dob', 'email', 'mobile_number', 'gender', 'address'];
  fields.forEach((key) => {
    if (data[key] !== undefined && data[key] !== null) {
      fd.append(key, data[key]);
    }
  });
  if (data.photo instanceof File) {
    fd.append('photo', data.photo);
  }
  return fd;
};

// GET /api/students?search=&page=&limit=
export const fetchStudents = async ({ search = '', page = 1, limit = 10 } = {}) => {
  const { data } = await api.get('/students', { params: { search, page, limit } });
  return data;
};

// GET /api/students/:id
export const fetchStudent = async (id) => {
  const { data } = await api.get(`/students/${id}`);
  return data;
};

// POST /api/students
export const createStudent = async (student) => {
  const { data } = await api.post('/students', toFormData(student), {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
};

// PUT /api/students/:id
export const updateStudent = async (id, student) => {
  const { data } = await api.put(`/students/${id}`, toFormData(student), {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
};

// DELETE /api/students/:id
export const deleteStudent = async (id) => {
  const { data } = await api.delete(`/students/${id}`);
  return data;
};
