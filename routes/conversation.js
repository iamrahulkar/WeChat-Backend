const express = require("express");

const getConversation  = require("../controllers/conversationController");

const conversationRouter = express.Router();

conversationRouter.get("/:conversationId", getConversation);

module.exports = conversationRouter;
