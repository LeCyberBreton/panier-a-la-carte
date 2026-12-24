import { fillWeek } from "../../../domain/menus/fillWeek.js";

// The week, with these people at every meal, then its dishes.
async function prepare(weeks, monday, { context, members, planned }) {
  const ids = members.map(({ id }) => id);
  const { id } = await weeks.create(monday, ids);
  const full = {
    ...context,
    people: new Map(members.map((person) => [person.id, person])),
  };
  await weeks.fillSlots(id, (week) => {
    const slots = week.slots.map((slot) =>
      slot.guests.some((guest) => ids.includes(guest))
        ? slot
        : { ...slot, guests: ids },
    );
    const filled = fillWeek(
      { ...week, slots },
      { planned, context: full, onlyEmpty: true },
    );
    return { slots: filled.slots, seed: filled.seed };
  });
}

/**
 * From the two questions of the first day to a week of menus (A14): the
 * people, the meals, then a week prepared and filled for them. A week
 * prepared for nobody is taken up again with them.
 * @param {{people: object, settings: object, weeks: object}} repositories
 * @param {string} monday The week.
 * @param {object} context What the generation needs, but the people.
 * @param {{names: string[], meals: string[], allergens: string[]}} answers
 *   The name given to each person, the meals to plan, and what nobody may eat.
 */
export async function startMenus(
  { people, settings, weeks },
  monday,
  context,
  { names, meals, allergens },
) {
  const members = await people.createFirst(
    names.map((name) => ({ name, allergens })),
  );
  try {
    await settings.setPlannedMeals(meals);
    await prepare(weeks, monday, { context, members, planned: meals });
  } catch (error) {
    // Nobody is left behind, so that the answers can be changed and sent again.
    for (const { id } of members) {
      await people.remove(id);
    }
    throw error;
  }
}
