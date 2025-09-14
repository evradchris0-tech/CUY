import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { CheckCircle2, AlertCircle, Clock, Loader2 } from "lucide-react";
import { taskService, Task as ApiTask } from "@/services/task.service";

interface Task {
  id: number;
  title: string;
  priority: "high" | "medium" | "low";
  deadline: string | null;
  progress: number;
}

const priorityConfig = {
  high: {
    icon: <AlertCircle size={16} className="text-red-500" />,
    color: "bg-red-100",
  },
  medium: {
    icon: <Clock size={16} className="text-amber-500" />,
    color: "bg-amber-100",
  },
  low: {
    icon: <CheckCircle2 size={16} className="text-green-500" />,
    color: "bg-green-100",
  },
};

// Fonction pour convertir les tâches de l'API au format attendu par le composant
const formatApiTask = (apiTask: ApiTask): Task => {
  return {
    id: apiTask.id,
    title: apiTask.title,
    priority: apiTask.priority,
    deadline: apiTask.deadline || null,
    progress: apiTask.progress,
  };
};

const AssignedTasks = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        setLoading(true);
        setError(null);

        // Récupérer l'ID de l'utilisateur connecté depuis le localStorage
        const userJson = localStorage.getItem("user");
        if (!userJson) {
          setError("Utilisateur non connecté");
          setLoading(false);
          return;
        }

        const user = JSON.parse(userJson);
        const userId = user.id;

        // Récupérer les tâches assignées à l'utilisateur
        const apiTasks = await taskService.getTasksByUser(userId);

        // Convertir les tâches au format attendu par le composant
        const formattedTasks = apiTasks.map(formatApiTask);

        setTasks(formattedTasks);
        setLoading(false);
      } catch (err) {
        console.error("Erreur lors de la récupération des tâches:", err);
        setError("Impossible de charger les tâches. Veuillez réessayer.");
        setLoading(false);
      }
    };

    fetchTasks();
  }, []);

  const handleRetry = () => {
    setLoading(true);
    setError(null);
    // Recharger les tâches
    const userJson = localStorage.getItem("user");
    if (userJson) {
      const user = JSON.parse(userJson);
      taskService
        .getTasksByUser(user.id)
        .then((apiTasks) => {
          setTasks(apiTasks.map(formatApiTask));
          setLoading(false);
        })
        .catch((err) => {
          console.error("Erreur lors de la récupération des tâches:", err);
          setError("Impossible de charger les tâches. Veuillez réessayer.");
          setLoading(false);
        });
    } else {
      setError("Utilisateur non connecté");
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-medium">Tâches assignées</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex justify-center items-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : error ? (
          <div className="text-center py-6">
            <p className="text-red-500 mb-2">{error}</p>
            <button
              onClick={handleRetry}
              className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary/90 transition-colors"
            >
              Réessayer
            </button>
          </div>
        ) : tasks.length === 0 ? (
          <div className="text-center py-6 text-muted-foreground">
            Aucune tâche assignée pour le moment.
          </div>
        ) : (
          <div className="space-y-5">
            {tasks.map((task) => (
              <div key={task.id} className="space-y-2">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <div
                      className={cn(
                        "p-1.5 rounded-full",
                        priorityConfig[task.priority].color
                      )}
                    >
                      {priorityConfig[task.priority].icon}
                    </div>
                    <div>
                      <h4 className="text-sm font-medium">{task.title}</h4>
                      <p className="text-xs text-muted-foreground">
                        Échéance:{" "}
                        {task.deadline ? task.deadline : "Non définie"}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-medium">{task.progress}%</span>
                </div>
                <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={cn(
                      "h-full rounded-full",
                      task.progress < 30
                        ? "bg-red-500"
                        : task.progress < 70
                        ? "bg-amber-500"
                        : "bg-green-500"
                    )}
                    style={{ width: `${task.progress}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default AssignedTasks;
