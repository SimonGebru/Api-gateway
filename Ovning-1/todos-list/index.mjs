export const handler = async () => {
    const todos = [
        { id: 1, title: "Köp mjölk", done: false },
        { id: 2, title: "Bygg API i AWS", done: true },
        { id: 3, title: "Träna", done: false },
      ];
    return {
        statusCode: 200,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(todos),
    };  
};