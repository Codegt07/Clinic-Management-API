const db = require('../db');

const PROFILE_QUERY = `
  SELECT u.id, u.name, u.email, p.dob, p.blood_group, p.allergies
  FROM users u
  JOIN patient_profiles p ON p.user_id = u.id
  WHERE u.id = ?
`;

async function getMyProfile(req, res) {
  try {
    const [rows] = await db.query(PROFILE_QUERY, [req.user.id]);

    res.status(200).json({
      profile: rows[0]
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: 'Could not fetch profile'
    });
  }
}

async function updateMyProfile(req, res) {
  const { dob, blood_group, allergies } = req.body;

  if (dob === undefined && blood_group === undefined && allergies === undefined) {
    return res.status(400).json({
      message: 'Nothing to update'
    });
  }

  try {
    await db.query(
      'UPDATE patient_profiles SET dob = COALESCE(?, dob), blood_group = COALESCE(?, blood_group), allergies = COALESCE(?, allergies) WHERE user_id = ?',
      [dob || null, blood_group || null, allergies || null, req.user.id]
    );

    res.status(200).json({
      message: 'Profile updated'
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: 'Could not update profile'
    });
  }
}

module.exports = { getMyProfile, updateMyProfile };
