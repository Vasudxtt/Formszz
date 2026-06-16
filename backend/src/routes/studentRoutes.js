import { Router } from 'express';
import * as controller from '../controllers/studentController.js';
import { uploadPhoto } from '../middleware/upload.js';
import { validateStudentBody } from '../middleware/validate.js';

const router = Router();

router.get('/', controller.getStudents);
router.get('/:id', controller.getStudent);

// uploadPhoto parses multipart and populates req.body + req.file BEFORE validation.
router.post('/', uploadPhoto, validateStudentBody, controller.createStudent);
router.put('/:id', uploadPhoto, validateStudentBody, controller.updateStudent);

router.delete('/:id', controller.deleteStudent);

export default router;
