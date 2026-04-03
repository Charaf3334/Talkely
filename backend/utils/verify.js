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