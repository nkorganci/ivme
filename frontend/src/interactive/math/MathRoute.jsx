import { topicOf } from './catalog.js';
import Review from './Review.jsx';
import TopicStudio from './TopicStudio.jsx';

/** /interaktif-ogrenme/matematik/<konu> ve /tekrar. */
export default function MathRoute({ id }) {
  return id === 'tekrar' ? <Review /> : <TopicStudio key={id} id={topicOf(id).id} />;
}
