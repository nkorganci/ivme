import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { preferredCurriculumCategories, publicCurriculumNavigation } from '../../frontend/src/curriculumNavigation.js';

export function learnCatalogFixture(root, rename = category => category) {
  const read = file => JSON.parse(readFileSync(join(root, file), 'utf8'));
  const identities = read('frontend/src/data/curriculumIdentities.json');
  const review = read('backend/src/main/resources/content-review-catalog.json');
  const byId = new Map([...review.categories, ...identities.canonicalUnits].map(category => [category.id, category]));
  const navigation = publicCurriculumNavigation(identities.curriculumNavigation.courses);
  return {
    summary: {},
    branches: review.branches,
    categories: [...byId.values()].map(rename),
    curriculumCategories: preferredCurriculumCategories(navigation, [...byId.values()]).map(rename),
    curriculumNavigation: navigation,
  };
}
