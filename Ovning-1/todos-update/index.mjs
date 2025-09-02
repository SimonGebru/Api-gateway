export const handler = async (event) => {
    const todos = [
      { id: 1, title: "Köp mjölk", done: false },
      { id: 2, title: "Bygg API i AWS", done: true }
    ];
  
    const id = Number(event?.pathParameters?.id);
    if (!Number.isFinite(id)) return json(400, { message: "Invalid id" });
  
    let data = null;
    try {
      data = event?.body ? JSON.parse(event.body) : null;
    } catch {
      return json(400, { message: "Invalid JSON body" });
    }
  
    const idx = todos.findIndex(t => t.id === id);
    if (idx === -1) return json(404, { message: "Todo not found" });
  
    if (data?.title !== undefined) todos[idx].title = String(data.title);
    if (data?.done  !== undefined) todos[idx].done  = !!data.done;
  
    return json(200, todos[idx]);
  };
  
  function json(status, obj) {
    return {
      statusCode: status,
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify(obj)
    };
  }