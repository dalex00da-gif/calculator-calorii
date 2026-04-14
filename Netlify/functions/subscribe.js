exports.handler = async function (event) {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  const { email } = JSON.parse(event.body);

  if (!email || !email.includes("@")) {
    return { statusCode: 400, body: JSON.stringify({ error: "Email invalid." }) };
  }

  const API_KEY = process.env.MAILERLITE_API_KEY;
  const GROUP_NAME = "Calorie Calculator";

  try {
    const groupsRes = await fetch("https://connect.mailerlite.com/api/groups?limit=100", {
      headers: {
        "Authorization": `Bearer ${API_KEY}`,
        "Content-Type": "application/json",
      },
    });
    const groupsData = await groupsRes.json();
    const group = groupsData.data.find(g => g.name === GROUP_NAME);

    if (!group) {
      return { statusCode: 500, body: JSON.stringify({ error: "Grupul MailerLite nu a fost găsit." }) };
    }

    const subRes = await fetch("https://connect.mailerlite.com/api/subscribers", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        groups: [group.id],
        status: "active",
      }),
    });

    const subData = await subRes.json();

    if (!subRes.ok) {
      return { statusCode: 400, body: JSON.stringify({ error: subData.message || "Eroare la abonare." }) };
    }

    return { statusCode: 200, body: JSON.stringify({ success: true }) };

  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: "Eroare server." }) };
  }
};
