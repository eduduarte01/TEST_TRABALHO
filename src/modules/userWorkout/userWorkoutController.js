import * as userWorkoutService from './userWorkoutService.js';

export const logWorkout = async (req, res) => {
    try {
        const userId = req.session.user.id;
        const { workoutId } = req.body;

        if (!workoutId) {
            req.flash("error", "Treino não especificado.");
            return res.redirect("/workouts");
        }

        await userWorkoutService.logWorkout(userId, workoutId);
        req.flash("success", "Treino registrado com sucesso!");
        res.redirect("/workouts/log");
    } catch (error) {
        console.error(error);
        req.flash("error", error.message);
        res.redirect("/workouts");
    }
};

export const getWorkoutLog = async (req, res) => {
    try {
        const userId = req.session.user.id;
        const logs = await userWorkoutService.getUserWorkouts(userId);
        res.render("pages/workout-log", { user: req.session.user, logs, messages: req.flash() });
    } catch (error) {
        console.error(error);
        req.flash("error", "Erro ao carregar histórico.");
        res.redirect("/feed");
    }
};

export const getProgress = async (req, res) => {
    try {
        const userId = req.session.user.id;
        const progress = await userWorkoutService.getUserProgress(userId);
        res.render("pages/progress-tracking", { user: req.session.user, progress, messages: req.flash() });
    } catch (error) {
        console.error(error);
        req.flash("error", "Erro ao carregar estatísticas.");
        res.redirect("/feed");
    }
};

export const deleteLoggedWorkout = async (req, res) => {
    try {
        const userId = req.session.user.id;
        const logId = req.params.id;

        await userWorkoutService.deleteLoggedWorkout(userId, logId);
        req.flash("success", "Registro removido com sucesso!");
    } catch (error) {
        console.error(error);
        req.flash("error", error.message);
    }
    res.redirect("/workouts/log");
};
