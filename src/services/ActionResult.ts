// What a service answers to the screen: it worked (with a message) or it was refused (with the reason).
export type ActionResult = { ok: true; message: string } | { ok: false; reason: string };
