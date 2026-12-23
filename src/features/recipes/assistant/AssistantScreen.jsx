import { useIngredients } from "../../ingredients/useIngredients.js";
import { ImportReview } from "../ImportReview.jsx";
import { useRecipeImport } from "../useRecipeImport.js";
import { useRecipeTexts } from "../useRecipeTexts.js";
import { AnswerPanel } from "./AnswerPanel.jsx";
import { RequestPanel } from "./RequestPanel.jsx";
import { useAssistantRequest } from "./useAssistantRequest.js";
import { BackLink } from "../../../ui/components/BackLink.jsx";

// What an assistant's recipe brings besides what a pasted one has: it is to
// try until cooked and validated (REC-25).
function moreOf({ meals, seasons, equipment, portable }) {
  return {
    meals,
    seasons,
    equipment,
    portable,
    source: "assistant",
    shareable: true,
    state: "toTry",
  };
}

/**
 * A recipe from an external AI assistant (REC-20 to REC-25): the request to
 * copy, the answer to paste, the check of its lines, then the form of a new
 * recipe. The app calls no AI service.
 * @param {{recipes: object, ingredients: object}} props The repositories.
 */
export function AssistantScreen({ recipes, ingredients }) {
  const { t, language } = useRecipeTexts();
  const { entries, run } = useIngredients(ingredients);
  const request = useAssistantRequest(entries, language);
  const state = useRecipeImport({ recipes, ingredients, entries, language });
  const actions = {
    ...state,
    create: (line) => run(() => state.create(line)),
  };
  return (
    <>
      <BackLink href="#/recipes">{t("recipes.back")}</BackLink>
      <h1>{t("recipes.assistant.title")}</h1>
      <p>{t("recipes.assistant.intro")}</p>
      {state.review ? (
        <ImportReview
          review={state.review}
          entries={entries}
          actions={actions}
        />
      ) : (
        <>
          <RequestPanel request={request} entries={entries} />
          <AnswerPanel
            onRead={(recipe) => state.start(recipe, moreOf(recipe))}
          />
        </>
      )}
    </>
  );
}
