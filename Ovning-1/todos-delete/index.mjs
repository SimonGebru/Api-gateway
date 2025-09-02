export const handler = async (event) => {
    const todos = [
      { id: 1, title: "Köp mjölk", done: false },
      { id: 2, title: "Bygg API i AWS", done: true }
    ];
  
    const id = Number(event?.pathParameters?.id);
    if (!Number.isFinite(id)) {
      return {
        statusCode: 400,
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body: JSON.stringify({ message: "Invalid id" }),
      };
    }
  
    const exists = todos.some(t => t.id === id);
    if (!exists) {
      return {
        statusCode: 404,
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body: JSON.stringify({ message: "Todo not found" }),
      };
    }
  
    return { statusCode: 204, headers: {}, body: "" };
  };