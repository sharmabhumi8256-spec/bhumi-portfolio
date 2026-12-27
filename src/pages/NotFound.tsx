import { PageTitle } from '../components/PageTitle';
import { Link } from '../router/Router';

export function NotFound() {
  return <><PageTitle title="This page isn't here."><p>The address may have changed.</p></PageTitle><div className="wrap actions" style={{ paddingBottom: '12vw' }}><Link className="button button--primary" to="">Go to the home page</Link><Link className="button" to="work">See my work</Link></div></>;
}
