const express = require('express');
const app = express();
app.use(express.json());
// Connecting to MOngoDB database
const { connectToDatabase } = require("./db");


const port = 3003;


// I want to create a CRUD flow(Create, Read, Update, Delete) for the hotel booking API.

const { ObjectId } = require("mongodb");

// 2. Retrieving, searching, or viewing existing amount of guests.
app.get("/guests", async (req, res) => {
  const db = await connectToDatabase();
  const guests = await db.collection("guests").find().toArray();
  res.json(guests);
});

app.get("/guests/count", async (req, res) => {
    try {
        const db = await connectToDatabase();
        const guests = db.collection("guests");

    const count = await guests.countDocuments({ isActive: true });

    res.status(200).json({
        totalGuests: count
    });

    } catch (error) {
        res.status(500).json({
        message: "Internal server error"
    });
    }
});


// 1. Create a new user account.
app.post("/guests", async (req, res) => {
    try {
        // console.log("REQ BODY:", req.body);
        const { name } = req.body;

        if (!name) {
            return res.status(400).json({
                message: "Guest name is required"
        });
    }

    const db = await connectToDatabase();
    const guests = db.collection("guests");

    const newGuest = {
        name: name,
        isActive: true
    };

    const result = await guests.insertOne(newGuest);

    res.status(201).json({
        message: "Guest created",
        guest: {
            id: result.insertedId,
            ...newGuest
        }
    });

    } catch (error) {
        console.error("POST /guests error:", error);
        res.status(500).json({
            message: error.message
        });
    }
});

// 3. Replace an entire guest profile.
app.put("/guests/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    // Validate ID
    if (!ObjectId.isValid(id)) {
        return res.status(400).json({
            message: "Invalid guest ID"
        });
    }

    // Validate input
    if (!name) {
        return res.status(400).json({
            message: "Guest name is required"
      });
    }

    const db = await connectToDatabase();
    const guests = db.collection("guests");

    const replacementGuest = {
        name: name,
        isActive: true
    };

    const result = await guests.replaceOne(
        { _id: new ObjectId(id) },
        replacementGuest
    );

    if (result.matchedCount === 0) {
        return res.status(404).json({
            message: "Guest not found"
      });
    }

    res.status(200).json({
        message: "Guest replaced",
        guest: {
            id: id,
            ...replacementGuest
        }
    });

  } catch (error) {
    console.error("PUT /guests/:id error:", error);
    res.status(500).json({
        message: error.message
    });
  }
});

// 4. Modify or update a part of the guest profile.
app.patch("/guests/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid guest ID" });
    }

    if (!name) {
      return res.status(400).json({ message: "Nothing to update" });
    }

    const db = await connectToDatabase();
    const guests = db.collection("guests");

    const result = await guests.updateOne(
      { _id: new ObjectId(id) },
      { $set: { name } }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ message: "Guest not found" });
    }

    res.status(200).json({
      message: "Guest updated"
    });

  } catch (error) {
    console.error("PATCH /guests/:id error:", error);
    res.status(500).json({ message: error.message });
  }
});

// 5. Soft delete a guest
app.delete("/guests/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const db = await connectToDatabase();
    const guests = db.collection("guests");

    const result = await guests.updateOne(
      { _id: new ObjectId(id), isActive: true }, //MongoDB uses _id as an ObjectId
      { $set: { isActive: false } }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({
        message: "Guest not found"
      });
    }

    res.sendStatus(204);

  } catch (error) {
    res.status(500).json({
      message: "Internal server error"
    });
  }
});

//Start the server
app.listen(port, () => {
    console.log('Server running on port ' + port);
});