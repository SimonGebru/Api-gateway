export const handler = async (event) => {

    const todos = [
        { id: 1, title: "Köp mjölk", done: false },
        { id: 2, title: "Bygg API i AWS", done: true },
      ];

      let data = null;
      try {
        data = event?.body ? JSON.parse(event.body) : null;
      } catch {
        return jsonResponse(400, { message: "Invalid JSON Body" });
      }
      if (!data || typeof data.title != "string") {
        return json(400, { message: "Title is required (string)" });
      }

      const maxId = todos.reduce((m, t) => Math.max(m, t.id), 0);
        const newTodo = { id: maxId + 1, title: data.title, done: !!data.done };
        todos.push(newTodo);
        return json(201, newTodo);
    };

    function json(status, obj) {
        return {
            statusCode: status, 
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(obj),
        };
    }