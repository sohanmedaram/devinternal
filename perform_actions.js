const http = require("http");
const { URLSearchParams } = require("url");

const HOST = "localhost";
const PORT = process.env.PORT || 3000;

function httpRequest(method, path, body, headers = {}) {
	// ...simple HTTP request helper...
	return new Promise((resolve, reject) => {
		const opts = { hostname: HOST, port: PORT, path, method, headers };
		const req = http.request(opts, res => {
			let data = "";
			res.setEncoding("utf8");
			res.on("data", chunk => (data += chunk));
			res.on("end", () => resolve({ statusCode: res.statusCode, headers: res.headers, body: data }));
		});
		req.on("error", reject);
		if (body) req.write(body);
		req.end();
	});
}

async function addUser(name, email) {
	const body = new URLSearchParams({ name, email }).toString();
	const res = await httpRequest("POST", "/api/users", body, {
		"Content-Type": "application/x-www-form-urlencoded",
		"Content-Length": Buffer.byteLength(body),
	});
	console.log("Add user response:", res.statusCode);
}

async function updateUser(id, name, email) {
	const body = new URLSearchParams({ id: String(id), name, email }).toString();
	const res = await httpRequest("POST", "/api/users/update", body, {
		"Content-Type": "application/x-www-form-urlencoded",
		"Content-Length": Buffer.byteLength(body),
	});
	console.log("Update user response:", res.statusCode);
}

async function deleteUser(id) {
	const res = await httpRequest("GET", `/api/users/delete/${id}`, null, {});
	console.log("Delete user response:", res.statusCode);
}

async function listUsers() {
	const res = await httpRequest("GET", "/api/users", null, {});
	try {
		const users = JSON.parse(res.body);
		console.log("Users:", users);
		return users;
	} catch (e) {
		console.error("Failed to parse users JSON:", e.message);
		return [];
	}
}

(async function main() {
	console.log(`Using server http://${HOST}:${PORT} — make sure it's running (npm start)`);
	await addUser("Alice", "alice@example.com");
	await new Promise(r => setTimeout(r, 200)); // small delay to let server write file
	let users = await listUsers();
	if (!users.length) {
		console.error("No users found after add; aborting.");
		return;
	}
	const id = users[0].id;
	await updateUser(id, "Alice Updated", "alice.updated@example.com");
	await new Promise(r => setTimeout(r, 200));
	users = await listUsers();
	await deleteUser(id);
	await new Promise(r => setTimeout(r, 200));
	await listUsers();
})();
