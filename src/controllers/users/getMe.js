// to be handled by: Oladele Ogunyemi
import { findPublicUser } from '../../services/authService.js';
import { sendSuccess } from '../../utils/respond.js';

// GET /api/v1/users/me  (Logged in)
// The logged in account with its name. The full biodata is at GET /profile.
export async function getMe(req, res) {
  sendSuccess(res, { data: { user: await findPublicUser(req.user.id) } });
}
