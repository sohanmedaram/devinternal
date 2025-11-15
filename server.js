const express = require("express");
const fs = require("fs-extra");

const app = express();
// replace body-parser with built-in parser
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

const DB = "./users.json";

function getUsers() {
	if (!fs.existsSync(DB)) return [];
	try {
		return fs.readJSONSync(DB);
	} catch (err) {
		console.error("Failed to read users DB, returning empty list:", err.message);
		return [];
	}
}
function saveUsers(data) {
	try {
		fs.writeJSONSync(DB, data, { spaces: 2 });
	} catch (err) {
		console.error("Failed to write users DB:", err.message);
	}
}

app.get("/api/users", (req, res) => res.json(getUsers()));

app.post("/api/users", (req, res) => {
	const users = getUsers();
	users.push({ id: Date.now(), name: req.body.name, email: req.body.email });
	saveUsers(users);
	res.redirect("/");
});

app.post("/api/users/update", (req, res) => {
	const id = Number(req.body.id);
	const users = getUsers().map(u =>
		u.id === id ? Object.assign({}, u, { name: req.body.name, email: req.body.email }) : u
	);
	saveUsers(users);
	res.redirect("/");
});

app.get("/api/users/delete/:id", (req, res) => {
	const id = Number(req.params.id);
	saveUsers(getUsers().filter(u => u.id !== id));
	res.redirect("/");
});

// use PORT env var if available
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
