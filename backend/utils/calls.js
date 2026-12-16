import pool from './db.js'
import { isConversationMember } from './verify.js'

const calls = new Map()

const isBusy = (email) => [...calls.values()].some(c => c.caller === email || c.callee === email)

export default function registerCallHandlers(io, socket)
{
	const me = socket.userID
	socket.join(`user_${me}`)

	const endCall = (callId, reason) => {
		const call = calls.get(callId)
		if (!call)
			return
		if (socket.id !== call.callerSocket && socket.id !== call.calleeSocket && !(me === call.callee && !call.calleeSocket))
			return
		clearTimeout(call.timer)
		calls.delete(callId)
		const callerTarget = call.callerSocket
		const calleeTarget = call.calleeSocket || `user_${call.callee}`
		io.to(callerTarget).to(calleeTarget).emit('call_ended', {callId, reason})
	}

	socket.on('call_user', async (data, reply) => {
		if (typeof(reply) !== 'function')
			return
		try
		{
			const conversationId = data?.conversationId
			if (!await isConversationMember(me, conversationId))
				return reply({error: 'Not authorized'})
			const other = await pool.query(`
				SELECT u.email FROM conversation_members cm
				JOIN users u ON u.id = cm.user_id
				WHERE cm.conversation_id = $1 AND u.email != $2 AND u.is_deleted = FALSE`, [conversationId, me])
			const caller = await pool.query('SELECT username, avatar_url FROM users WHERE email = $1', [me])
			const callee = other.rows[0]?.email
			if (!callee || !io.sockets.adapter.rooms.has(`user_${callee}`))
				return reply({error: 'This user is offline'})
			if (!socket.connected)
				return
			if (isBusy(me) || isBusy(callee))
				return reply({error: 'User is busy'})
			const callId = crypto.randomUUID()
			const timer = setTimeout(() => {
				io.to(socket.id).to(`user_${callee}`).emit('call_ended', {callId, reason: 'No answer'})
				calls.delete(callId)
			}, 30000)
			calls.set(callId, {caller: me, callee, callerSocket: socket.id, calleeSocket: null, timer})
			io.to(`user_${callee}`).emit('incoming_call', {callId, ...caller.rows[0]})
			reply({callId})
		}
		catch (error)
		{
			reply({error: 'Call failed'})
		}
	})

	socket.on('call_accept', (data) => {
		const call = calls.get(data?.callId)
		if (!call || call.callee !== me || call.calleeSocket)
			return socket.emit('call_ended', {callId: data?.callId, reason: 'Call no longer available'})
		clearTimeout(call.timer)
		call.calleeSocket = socket.id
		socket.to(`user_${me}`).emit('call_ended', {callId: data.callId})
		io.to(call.callerSocket).emit('call_accepted', {callId: data.callId})
	})

	socket.on('call_signal', (data) => {
		const call = calls.get(data?.callId)
		if (!call || !call.calleeSocket)
			return
		let target = null
		if (socket.id === call.callerSocket)
			target = call.calleeSocket
		else if (socket.id === call.calleeSocket)
			target = call.callerSocket
		if (target)
			io.to(target).emit('call_signal', {callId: data.callId, description: data.description, candidate: data.candidate})
	})

	socket.on('call_end', (data) => endCall(data?.callId, 'Call ended'))

	socket.on('disconnect', () => {
		for (const [callId, call] of calls)
		{
			if (call.callerSocket === socket.id || call.calleeSocket === socket.id)
				endCall(callId, 'Connection lost')
		}
	})
}