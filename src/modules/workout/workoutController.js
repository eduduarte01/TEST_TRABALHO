import * as workoutService from './workoutService.js';

export const showCreateForm = async (req, res) => {
  try {
    const categories = await workoutService.getAllCategories();
    res.render("pages/create-workout", {
      title: "Criar Treino | FitTrack",
      categories,
      messages: req.flash(),
      user: req.session.user || null,
    });
  } catch (error) {
    console.error(error);
    req.flash("error", "Erro ao carregar formulário.");
    res.redirect("/feed");
  }
};

export const createWorkout = async (req, res) => {
  try {
    const userId = req.session.user.id;
    const file = req.file;

    await workoutService.createWorkout(req.body, userId, file);

    req.flash("success", "Treino criado com sucesso!");
    res.redirect("/feed");
  } catch (error) {
    console.error(error);
    req.flash("error", error.message);
    res.redirect("/workouts/create");
  }
};

export const listWorkouts = async (req, res) => {
  try {
    const workouts = await workoutService.listAllWorkouts();

    res.render("pages/home", {
      title: "Treinos | FitTrack",
      workouts,
      messages: req.flash(),
      user: req.session.user || null,
    });
  } catch (error) {
    console.error(error);
    req.flash("error", "Erro ao carregar treinos.");
    res.redirect("/feed");
  }
};

export const listWorkoutsPage = async (req, res) => {
  try {
    const workouts = await workoutService.listAllWorkouts();

    res.render("pages/workout", {
      title: "Treinos | FitTrack",
      workouts,
      messages: req.flash(),
      user: req.session.user || null,
    });
  } catch (error) {
    console.error(error);
    req.flash("error", "Erro ao carregar treinos.");
    res.redirect("/feed");
  }
};


export const showWorkoutDetails = async (req, res) => {
  try {
    const workout = await workoutService.getWorkoutById(req.params.id);

    res.render("pages/workout-details", {
      title: workout.title,
      workout,
      messages: req.flash(),
      user: req.session.user || null,
    });
  } catch (error) {
    console.error(error);
    req.flash("error", error.message);
    res.redirect("/feed");
  }
};

export const deleteWorkout = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.session.user.id;

    await workoutService.deleteWorkout(id, userId);

    req.flash("success", "Treino excluído com sucesso.");
    res.redirect("/feed");
  } catch (error) {
    console.error("erro ao deletar :", error);
    req.flash("error", error.message);
    res.redirect("/feed");
  }
};
