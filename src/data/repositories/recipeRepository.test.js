import Dexie from "dexie";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { recipeFields } from "../../domain/recipes/fixtures.js";
import { createDatabase } from "../db/createDatabase.js";
import { randomId } from "../records.js";
import { createRecipeRepository } from "./recipeRepository.js";

let name;
let database;
let repository;

beforeEach(async () => {
  name = `pac-test-${randomId()}`;
  database = createDatabase(name);
  await database.open();
  repository = createRecipeRepository(database);
});

afterEach(async () => {
  database.close();
  await Dexie.delete(name);
});

describe("the recipes (2.7)", () => {
  it("adds one and reads it back", async () => {
    const recipe = await repository.create(recipeFields());
    expect(recipe).toMatchObject({ ...recipeFields(), deletedAt: null });
    expect(await repository.all()).toEqual([recipe]);
    expect(await repository.get(recipe.id)).toEqual(recipe);
  });

  it("refuses a recipe that breaks its rules", async () => {
    await expect(
      repository.create(recipeFields({ title: "" })),
    ).rejects.toThrow(/title/);
    expect(await repository.all()).toEqual([]);
  });

  it("changes a recipe, and refuses a change that breaks it", async () => {
    const { id } = await repository.create(recipeFields());
    await repository.update(id, { title: "Green soup", servings: 2 });
    expect(await repository.get(id)).toMatchObject({
      title: "Green soup",
      servings: 2,
    });
    await expect(repository.update(id, { meals: [] })).rejects.toThrow();
  });

  it("duplicates a recipe into an independent copy (REC-03)", async () => {
    const original = await repository.create(recipeFields());
    const copy = await repository.duplicate(original.id, "Leaf soup (copy)");
    expect(copy.id).not.toBe(original.id);
    expect(copy).toMatchObject({
      ...recipeFields(),
      title: "Leaf soup (copy)",
    });
    await repository.update(copy.id, { servings: 6 });
    expect((await repository.get(original.id)).servings).toBe(4);
  });

  it("suspends and reactivates without changing anything else (SUS-01)", async () => {
    const { id } = await repository.create(recipeFields());
    await repository.setState(id, "suspended");
    expect(await repository.get(id)).toMatchObject({
      ...recipeFields(),
      state: "suspended",
    });
    await repository.setState(id, "active");
    expect((await repository.get(id)).state).toBe("active");
    await expect(repository.setState(id, "lost")).rejects.toThrow();
  });

  it("removes a recipe, keeps it stored, and puts it back", async () => {
    const { id } = await repository.create(recipeFields());
    await repository.remove(id);
    expect(await repository.all()).toEqual([]);
    expect(await repository.get(id)).toBeNull();
    expect((await database.table("recipe").get(id)).deletedAt).not.toBeNull();
    await repository.restore(id);
    expect(await repository.get(id)).not.toBeNull();
  });

  it("keeps the unsaved form of a recipe until it is cleared (REC-02)", async () => {
    expect(await repository.getDraft("new")).toBeNull();
    await repository.saveDraft("new", { title: "Half typed" });
    expect(await repository.getDraft("new")).toEqual({ title: "Half typed" });
    await repository.clearDraft("new");
    expect(await repository.getDraft("new")).toBeNull();
  });
});
