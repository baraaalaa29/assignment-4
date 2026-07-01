const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();

app.use(express.json());

const filePath = path.join(__dirname, 'users.json');

const readUsersFromFile = () => {
    try {
        if (!fs.existsSync(filePath)) {
            fs.writeFileSync(filePath, JSON.stringify([]));
            return [];
        }
        const fileData = fs.readFileSync(filePath, 'utf-8');
        return JSON.parse(fileData || '[]');
    } catch (error) {
        console.error("خطأ في قراءة ملف البيانات:", error);
        return [];
    }
};

const writeUsersToFile = (users) => {
    try {
        fs.writeFileSync(filePath, JSON.stringify(users, null, 2), 'utf-8');
    } catch (error) {
        console.error("خطأ في الكتابة داخل ملف البيانات:", error);
    }
};


// -------------------------------------------------------------
// --------------------------------1-----------------------------
app.post('/user', (req, res) => {
    const { name, age, email } = req.body || {};
    
    if (!name || !age || !email) {
        return res.status(400).json({ message: "Missing required fields (name, age, email)." });
    }

    const users = readUsersFromFile();

    const isEmailExist = users.some(user => user.email === email);
    if (isEmailExist) {
        return res.status(400).json({ message: "Email already exists." });
    }

    const newUser = {
        id: Date.now(), 
        name,
        age,
        email
    };

    users.push(newUser);
    writeUsersToFile(users);

    return res.status(201).json({ message: "User added successfully." });
});


// -------------------------------------------------------------
// ------------------------------2-------------------------------
app.patch('/user/:id', (req, res) => {
    const userId = req.params.id;
    const { name, age, email } = req.body || {}; // حماية كاملة ضد الـ undefined body
    
    const users = readUsersFromFile();

    // البحث عن مكان المستخدم في المصفوفة باستخدام الـ ID
    const userIndex = users.findIndex(user => user.id == userId);

    if (userIndex === -1) {
        return res.status(404).json({ message: "User ID not found." });
    }

    if (name !== undefined) users[userIndex].name = name;
    if (age !== undefined) users[userIndex].age = age;
    if (email !== undefined) users[userIndex].email = email;

    writeUsersToFile(users);

    return res.status(200).json({ message: "User age updated successfully." });
});


// -------------------------------------------------------------
// ----------------------------3---------------------------------
app.delete('/user/:id', (req, res) => {
    const userId = req.params.id;
    const users = readUsersFromFile();

    const userExists = users.some(user => user.id == userId);
    if (!userExists) {
        return res.status(404).json({ message: "User ID not found." });
    }

    const updatedUsers = users.filter(user => user.id != userId);
    
    writeUsersToFile(updatedUsers);

    return res.status(200).json({ message: "User deleted successfully." });
});


// -------------------------------------------------------------
// -------------------------------4------------------------------
app.get('/user/getByName', (req, res) => {
    const searchName = req.query.name;

    if (!searchName) {
        return res.status(400).json({ message: "Name query parameter is required." });
    }

    const users = readUsersFromFile();

    const user = users.find(u => u.name?.toLowerCase() === searchName.toLowerCase());

    if (!user) {
        return res.status(404).json({ message: "User name not found." });
    }

    return res.status(200).json(user);
});


const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server is running successfully on port ${PORT}`);
});

// 5. API: Get all users (GET /user)
app.get('/user', (req, res) => {
    const users = readUsersFromFile();
    return res.status(200).json(users);
});


// 6. API: Filter users by minimum age (GET /user/filter)
app.get('/user/filter', (req, res) => {
    const minAge = Number(req.query.minAge);

    if (isNaN(minAge)) {
        return res.status(400).json({ message: "Invalid minAge parameter." });
    }

    const users = readUsersFromFile();

    const filteredUsers = users.filter(user => Number(user.age) >= minAge);

    if (filteredUsers.length === 0) {
        return res.status(404).json({ message: "no user found" });
    }

    return res.status(200).json(filteredUsers);
});


// 7. API: Get User by ID (GET /user/:id)
app.get('/user/:id', (req, res) => {
    const userId = req.params.id;
    const users = readUsersFromFile();

    const user = users.find(u => u.id == userId);

    if (!user) {
        return res.status(404).json({ message: "User not found." });
    }

    return res.status(200).json(user);
});