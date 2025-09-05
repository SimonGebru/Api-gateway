
const eventsData = {
  events: [
    {
      id: 1,
      artist: "Lasse-Stefans",
      date: "21 MAR",
      arena: "Kjell Härnqvistsalen",
      time: "19.00 - 21.00",
      price: "350 sek",
    },
    {
      id: 2,
      artist: "Pelle trubadur",
      date: "29 MAR",
      arena: "Pubelipub",
      time: "22.00 - 00.00",
      price: "110 sek",
    },
    {
      id: 3,
      artist: "Kajsas kör",
      date: "10 APR",
      arena: "Götaplatsen",
      time: "15.00 - 16.00",
      price: "99 sek",
    },
    {
      id: 4,
      artist: "Klubb Untz",
      date: "17 APR",
      arena: "Din favoritkällare",
      time: "22.00 - du tröttnar",
      price: "150 sek",
    },
  ],
};


function json(status, obj) {
  return {
    statusCode: status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(obj),
  };
}

// ---- GET /events ----
module.exports.getEvents = async () => {
  return json(200, eventsData);
};

// ---- POST /tickets ----
module.exports.buyTicket = async (event) => {
  try {
    const body = event.body ? JSON.parse(event.body) : {};
    const eventId = Number(body.eventId);
    const quantity = body.quantity ? Number(body.quantity) : 1;

    if (!eventId || Number.isNaN(eventId) || eventId <= 0) {
      return json(400, { error: "eventId saknas eller är ogiltigt" });
    }
    if (Number.isNaN(quantity) || quantity <= 0) {
      return json(400, { error: "quantity måste vara ett positivt tal" });
    }

    const theEvent = eventsData.events.find((e) => e.id === eventId);
    if (!theEvent) {
      return json(404, { error: `Event med id ${eventId} hittades inte` });
    }

    const ticketNumber = generateTicketNumber();
    return json(201, {
      event: theEvent,
      quantity,
      ticketNumber,
      message: "Biljett beställd",
    });
  } catch (err) {
    return json(500, { error: "Internt fel", details: String(err?.message || err) });
  }
};

function generateTicketNumber() {
  const prefix = "ABC";
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, ""); 
  const rand = Math.random().toString(16).slice(2, 6).toUpperCase();    
  return `${prefix}-${date}-${rand}`;
}