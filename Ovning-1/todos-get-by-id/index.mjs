export const handler = async (event) => {
    const todos = [
      { id: 1, title: "Köp mjölk", done: false },
      { id: 2, title: "Bygg API i AWS", done: true },
      { id: 3, title: "Träna", done: false },
    ];

    const idStr = event?.pathParameters?.id;
    const id = Number(idStr);

    if (!Number.isFinite(id)) {
      return {
        statusCode: 400,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: "Invalid ID" }),
      };
    }

    const found = todos.find(t => t.id === id);
    if (!found) {
      return {
        statusCode: 404,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: "Todo not found" }),
      };
    }

    return {
        statusCode: 200,
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body: JSON.stringify(found),
      };
    };