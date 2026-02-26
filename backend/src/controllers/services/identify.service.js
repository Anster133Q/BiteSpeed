const prisma = require("../../prisma");

const identifyContact = async (email, phoneNumber) => {
  if (!email && !phoneNumber) {
    throw new Error("Email or phoneNumber required");
  }

  const matchedContacts = await prisma.contact.findMany({
    where: {
      OR: [
        email ? { email } : undefined,
        phoneNumber ? { phoneNumber } : undefined,
      ].filter(Boolean),
    },
    orderBy: { createdAt: "asc" },
  });

  if (matchedContacts.length === 0) {
    const newContact = await prisma.contact.create({
      data: {
        email,
        phoneNumber,
        linkPrecedence: "primary",
      },
    });

    return {
      primaryContatctId: newContact.id,
      emails: [newContact.email],
      phoneNumbers: [newContact.phoneNumber],
      secondaryContactIds: [],
    };
  }

  let primary =
    matchedContacts.find((c) => c.linkPrecedence === "primary") ||
    matchedContacts[0];

  const primaries = matchedContacts.filter(
    (c) => c.linkPrecedence === "primary"
  );

  if (primaries.length > 1) {
    primary = primaries.sort(
      (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
    )[0];

    for (const p of primaries) {
      if (p.id !== primary.id) {
        await prisma.contact.update({
          where: { id: p.id },
          data: {
            linkPrecedence: "secondary",
            linkedId: primary.id,
          },
        });
      }
    }
  }

  const emailExists = matchedContacts.some((c) => c.email === email);
  const phoneExists = matchedContacts.some(
    (c) => c.phoneNumber === phoneNumber
  );

  if (!emailExists || !phoneExists) {
    await prisma.contact.create({
      data: {
        email,
        phoneNumber,
        linkPrecedence: "secondary",
        linkedId: primary.id,
      },
    });
  }

  const allLinked = await prisma.contact.findMany({
    where: {
      OR: [{ id: primary.id }, { linkedId: primary.id }],
    },
  });

  return {
    primaryContatctId: primary.id,
    emails: [...new Set(allLinked.map((c) => c.email).filter(Boolean))],
    phoneNumbers: [
      ...new Set(allLinked.map((c) => c.phoneNumber).filter(Boolean)),
    ],
    secondaryContactIds: allLinked
      .filter((c) => c.linkPrecedence === "secondary")
      .map((c) => c.id),
  };
};

module.exports = { identifyContact };