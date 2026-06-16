import * as studentService from '../services/studentService.js';
import { UPLOAD_DIR } from '../middleware/upload.js';
import path from 'path';
import fs from 'fs/promises';

/**
 * Build a public photo URL path from a multer file, or undefined if no file.
 * Stored value is a relative path the frontend resolves against VITE_API_URL.
 */
const photoPathFromFile = (file) => (file ? `/uploads/${file.filename}` : undefined);

/** Best-effort removal of an uploaded file (used on rollback / replace). */
const removeFileQuietly = async (relativePath) => {
  if (!relativePath) return;
  try {
    const filename = path.basename(relativePath);
    await fs.unlink(path.join(UPLOAD_DIR, filename));
  } catch {
    // ignore — file may already be gone
  }
};

// GET /api/students?search=&page=&limit=
export const getStudents = async (req, res, next) => {
  try {
    const { search, page, limit } = req.query;
    const result = await studentService.listStudents({ search, page, limit });
    res.json(result);
  } catch (err) {
    next(err);
  }
};

// GET /api/students/:id
export const getStudent = async (req, res, next) => {
  try {
    const student = await studentService.getStudentById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    res.json(student);
  } catch (err) {
    next(err);
  }
};

// POST /api/students  (multipart/form-data, optional "photo")
export const createStudent = async (req, res, next) => {
  try {
    const photo_url = photoPathFromFile(req.file);
    const student = await studentService.createStudent({ ...req.body, photo_url });
    res.status(201).json(student);
  } catch (err) {
    // If the DB insert failed after a file was saved, clean it up.
    await removeFileQuietly(photoPathFromFile(req.file));
    next(err);
  }
};

// PUT /api/students/:id  (multipart/form-data, optional "photo")
export const updateStudent = async (req, res, next) => {
  try {
    // Only override photo_url when a new file was uploaded; otherwise leave
    // it undefined so the service preserves the existing photo.
    const photo_url = photoPathFromFile(req.file);
    const payload = { ...req.body };
    if (photo_url !== undefined) payload.photo_url = photo_url;

    const existing = await studentService.getStudentById(req.params.id);
    if (!existing) {
      await removeFileQuietly(photo_url);
      return res.status(404).json({ message: 'Student not found' });
    }

    const student = await studentService.updateStudent(req.params.id, payload);

    // Remove the old photo if it was replaced.
    if (photo_url && existing.photo_url && existing.photo_url !== photo_url) {
      await removeFileQuietly(existing.photo_url);
    }

    res.json(student);
  } catch (err) {
    await removeFileQuietly(photoPathFromFile(req.file));
    next(err);
  }
};

// DELETE /api/students/:id
export const deleteStudent = async (req, res, next) => {
  try {
    const student = await studentService.deleteStudent(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    await removeFileQuietly(student.photo_url);
    res.json({ message: 'Student deleted', student });
  } catch (err) {
    next(err);
  }
};
