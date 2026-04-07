import pool from "./db.js"

export const checkIsAccountVerified = async (token, email) => {
	const response = await fetch(`${process.env.BACKEND_URL}/auth/is-account-verified`, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			'Authorization': `Bearer ${token}`
		},
		body: JSON.stringify({email: email})
	})
	return (response.status !== 200) ? {status: false, error: 'Your account is not verified'} : {status: true}
}

export const isConversationMember = async (email, conversationId) => {
	if (!conversationId || isNaN(Number(conversationId)))
		return false
	try
	{
		const userResult = await pool.query('SELECT id FROM users WHERE email = $1 AND is_deleted = FALSE', [email])
		if (!userResult.rows.length)
			return false
		const userID = userResult.rows[0].id
		const memberResult = await pool.query('SELECT 1 FROM conversation_members WHERE conversation_id = $1 AND user_id = $2', [conversationId, userID])
		return memberResult.rows.length > 0
	}
	catch (error)
	{
		return false
	}
}