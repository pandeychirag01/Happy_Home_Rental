import { Router } from 'express';
import { z } from 'zod';
import { query, withTransaction } from '../../shared/database/db.js';
import { requireAuth } from '../../shared/middleware/auth.middleware.js';
import { validateBody } from '../../shared/middleware/validate.middleware.js';

const router = Router();

const updateWorkflowSchema = z.object({
  tasks: z.array(
    z.object({
      id: z.string().trim().min(1),
      time: z.string().trim().min(1),
      title: z.string().trim().min(1),
      done: z.boolean()
    })
  )
});

router.use(requireAuth);

router.get('/tasks', async (_req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT id, time, title, done FROM public.pg_workflow_tasks ORDER BY sort_order ASC`
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
});

router.patch('/tasks/:id/toggle', async (req, res, next) => {
  try {
    const { rows } = await query(
      `UPDATE public.pg_workflow_tasks
       SET done = NOT done
       WHERE id = $1
       RETURNING id, time, title, done`,
      [req.params.id]
    );
    if (!rows[0]) {
      return res.status(404).json({ success: false, message: 'Workflow task not found.' });
    }
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    next(err);
  }
});

router.put('/tasks', validateBody(updateWorkflowSchema), async (req, res, next) => {
  try {
    const rows = await withTransaction(async client => {
      for (let i = 0; i < req.body.tasks.length; i++) {
        const t = req.body.tasks[i];
        await client.query(
          `INSERT INTO public.pg_workflow_tasks (id, time, title, done, sort_order)
           VALUES ($1, $2, $3, $4, $5)
           ON CONFLICT (id)
           DO UPDATE SET time = EXCLUDED.time, title = EXCLUDED.title, done = EXCLUDED.done, sort_order = EXCLUDED.sort_order`,
          [t.id, t.time, t.title, t.done, i + 1]
        );
      }
      const resTasks = await client.query(
        `SELECT id, time, title, done FROM public.pg_workflow_tasks ORDER BY sort_order ASC`
      );
      return resTasks.rows;
    });
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
});

export default router;
