const express = require("express");

const {
    getDeployments,
    getDeploymentByIdForUser,
    getDeploymentStats,
    getDeploymentStatsForUser,
    getProjectSummaries,
    getProjectSummariesForUser,
    createDeployment,
    queryDeployments,
} = require("../services/deploymentService");

const router = express.Router();

router.get("/health", async (req, res) => {
    const userEmail = String(req.query.userEmail || "").trim().toLowerCase();
    const deployments = userEmail
        ? (await queryDeployments({ userEmail })).deployments
        : await getDeployments();

    return res.json({
        message: "Deploy Track Backend Running",
        storage: "json-file",
        totalDeployments: deployments.length,
    });
});

router.get("/deployments", async (req, res) => {
    try {
        const result = await queryDeployments(req.query);

        return res.json({
            count: result.deployments.length,
            filters: result.filters,
            deployments: result.deployments,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            error: "Unable to load deployments.",
        });
    }
});

router.get("/deployments/:id", async (req, res) => {
    try {
        const deployment = await getDeploymentByIdForUser(req.params.id, req.query.userEmail);

        return res.json({
            success: true,
            deployment,
        });
    } catch (error) {
        const statusCode = error.statusCode || 500;
        const message = statusCode === 500
            ? "Unable to load deployment details."
            : error.message;

        return res.status(statusCode).json({
            success: false,
            error: message,
        });
    }
});

router.get("/stats", async (req, res) => {
    try {
        const userEmail = String(req.query.userEmail || "").trim().toLowerCase();
        const stats = userEmail
            ? await getDeploymentStatsForUser(userEmail)
            : await getDeploymentStats();

        return res.json({
            success: true,
            stats,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            error: "Unable to load dashboard stats.",
        });
    }
});

router.get("/projects", async (req, res) => {
    try {
        const userEmail = String(req.query.userEmail || "").trim().toLowerCase();
        const projects = userEmail
            ? await getProjectSummariesForUser(userEmail)
            : await getProjectSummaries();

        return res.json({
            success: true,
            count: projects.length,
            projects,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            error: "Unable to load project summaries.",
        });
    }
});

router.post("/deployments", async (req, res) => {
    try {
        const deployment = await createDeployment(req.body);

        return res.status(201).json({
            success: true,
            deployment,
        });
    } catch (error) {
        const statusCode = error.statusCode || 500;
        const message = statusCode === 500
            ? "Unable to save deployment."
            : error.message;

        return res.status(statusCode).json({
            success: false,
            error: message,
        });
    }
});

module.exports = router;
