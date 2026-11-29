import SessionNote from "../models/SessionNote.js";
import Session from "../models/Session.js";
import Client from "../models/Client.js";

// Get notes shared with the logged-in client
export const getMyNotes = async (req, res) => {
  try {
    if (req.userRole !== "client") {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const notes = await SessionNote.find({
      client: req.user._id,
      isConfidential: false,
      status: "completed",
    })
      .sort({ createdAt: -1 })
      .select("-__v");

    res.status(200).json({
      success: true,
      count: notes.length,
      notes,
    });
  } catch (error) {
    console.error("Get client notes error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch notes",
    });
  }
};

// Create a session note (therapist only)
export const createNote = async (req, res) => {
  try {
    if (req.userRole !== "therapist") {
      return res.status(403).json({
        success: false,
        message: "Only therapists can create notes",
      });
    }

    const {
      clientId,
      sessionId,
      noteType,
      subjective,
      objective,
      assessment,
      plan,
      generalNote,
      status,
      isConfidential,
    } = req.body;

    if (!clientId) {
      return res.status(400).json({
        success: false,
        message: "Client ID is required",
      });
    }

    const client = await Client.findOne({
      _id: clientId,
      therapist: req.user._id,
    });

    if (!client) {
      return res.status(403).json({
        success: false,
        message: "This client is not assigned to you",
      });
    }

    if (sessionId) {
      const session = await Session.findOne({
        _id: sessionId,
        client: clientId,
        therapist: req.user._id,
      });

      if (!session) {
        return res.status(400).json({
          success: false,
          message: "Invalid session",
        });
      }
    }

    if (noteType && !["SOAP", "General"].includes(noteType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid note type",
      });
    }

    if (status && !["draft", "completed"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid note status",
      });
    }

    const note = await SessionNote.create({
      therapist: req.user._id,
      client: clientId,
      session: sessionId || undefined,
      noteType: noteType || "SOAP",
      subjective: subjective || "",
      objective: objective || "",
      assessment: assessment || "",
      plan: plan || "",
      generalNote: generalNote || "",
      status: status || "draft",
      isConfidential: isConfidential === false ? false : true,
    });

    res.status(201).json({
      success: true,
      message: "Note created successfully",
      note,
    });
  } catch (error) {
    console.error("Create note error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to create note",
    });
  }
};

// Get notes created by the logged-in therapist
export const getTherapistNotes = async (req, res) => {
  try {
    const notes = await SessionNote.find({
      therapist: req.user._id,
    })
      .populate("client", "name email")
      .populate("session", "sessionDate startTime endTime")
      .sort({ createdAt: -1 })
      .select("-__v");

    res.status(200).json({
      success: true,
      count: notes.length,
      notes,
    });
  } catch (error) {
    console.error("Get therapist notes error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch therapist notes",
    });
  }
};


// Update an existing session note (therapist only)
export const updateNote = async (req, res) => {
  try {
    if (req.userRole !== "therapist") {
      return res.status(403).json({
        success: false,
        message: "Only therapists can update notes",
      });
    }

    const {
      noteType,
      subjective,
      objective,
      assessment,
      plan,
      generalNote,
      status,
      isConfidential,
    } = req.body;

    const note = await SessionNote.findOne({
      _id: req.params.id,
      therapist: req.user._id,
    });

    if (!note) {
      return res.status(404).json({
        success: false,
        message: "Session note not found",
      });
    }

    if (noteType !== undefined) {
      if (!["SOAP", "General"].includes(noteType)) {
        return res.status(400).json({
          success: false,
          message: "Invalid note type",
        });
      }
      note.noteType = noteType;
    }

    if (status !== undefined) {
      if (!["draft", "completed"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid note status",
        });
      }
      note.status = status;
    }

    if (isConfidential !== undefined) {
      if (typeof isConfidential !== "boolean") {
        return res.status(400).json({
          success: false,
          message: "Invalid confidentiality value",
        });
      }
      note.isConfidential = isConfidential;
    }

    if (subjective !== undefined) note.subjective = subjective;
    if (objective !== undefined) note.objective = objective;
    if (assessment !== undefined) note.assessment = assessment;
    if (plan !== undefined) note.plan = plan;
    if (generalNote !== undefined) note.generalNote = generalNote;

    
    await note.save();

    return res.status(200).json({
      success: true,
      message: "Session note updated successfully",
      note,
    });
  } catch (error) {
    console.error("Update note error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update session note",
    });
  }
};
