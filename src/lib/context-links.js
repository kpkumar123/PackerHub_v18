// Sentence builders for <ContextLinks>: 2 to 3 natural inline links per page body (Task 6).
import { cityUrl, stateUrl } from './paths.js';
import { routesHubPath, routeLabel } from './routes.js';

const est = { a: 'moving cost estimator', href: '/moving-cost-estimator/' };
const link = (a, href) => ({ a, href });

export function cityLinks(city, state, cityRoutes = [], nearestCity = null) {
  const out = [[`Not sure what your move will cost in ${city.name}? The `, est, ' gives an instant range for a house, bike or car move between any two of our cities.']];
  if (cityRoutes.length >= 2) {
    out.push([`Moving to another city? See `, link(`packers and movers ${routeLabel(cityRoutes[0])}`, cityRoutes[0].path), ' or ', link(`${routeLabel(cityRoutes[1])}`, cityRoutes[1].path), '.']);
  } else if (cityRoutes.length === 1) {
    out.push([`Moving to another city? See `, link(`packers and movers ${routeLabel(cityRoutes[0])}`, cityRoutes[0].path), ' or ', link('all intercity routes', routesHubPath), '.']);
  } else {
    out.push(['Moving to another state? Browse our ', link('intercity moving routes', routesHubPath), ' for distances, delivery times and starting prices.']);
  }
  out.push([`${city.name} is one of the cities we serve across `, link(state.name, stateUrl(state)), nearestCity ? [`; the closest neighbouring page is `, link(`packers and movers in ${nearestCity.name}`, cityUrl(nearestCity))] : '', '.'].flat());
  return out;
}

export function areaLinks(city, area, sibling) {
  return [
    [`Planning a move from ${area.name}? Use the `, est, ' for an instant price range before you call.'],
    [`Every ${area.name} move is priced from the rate list on the `, link(`packers and movers in ${city.name}`, cityUrl(city)), ' page.'],
    ...(sibling ? [[`Next door, see `, link(`packers and movers in ${sibling.name}`, sibling.href), '.']] : []),
  ];
}

export function nearLinks(city, town, sibling) {
  return [
    [`Moving from ${town.name}? Try the `, est, ' to see a price range before the free survey.'],
    [`${town.name} moves are quoted from the `, link(`${city.name} rate card`, cityUrl(city)), '.'],
    ...(sibling ? [[`Also serving nearby: `, link(`${sibling.name}`, sibling.href), '.']] : []),
  ];
}

export function routeLinksText(route, relatedRoute) {
  return [
    [`Want a quote for your own load? Use the `, est, ` to price ${route.from.name} to ${route.to.name} by house size.`],
    [`Local rates and areas are on the `, link(`packers and movers in ${route.from.name}`, cityUrl(route.from)), ' and ', link(`${route.to.name}`, cityUrl(route.to)), ' pages.'],
    ...(relatedRoute ? [['Coming back? See ', link(`packers and movers ${routeLabel(relatedRoute)}`, relatedRoute.path), '.']] : []),
  ];
}

export function blogLinks(city, state) {
  const out = [['Planning your own move? The ', est, ' gives an instant price range.']];
  if (city) out.push([`For prices and areas, see `, link(`packers and movers in ${city.name}`, cityUrl(city)), state ? [' or the ', link(`${state.name} page`, stateUrl(state)), '.'] : '.'].flat());
  else if (state) out.push(['See PackersHub in ', link(state.name, stateUrl(state)), '.']);
  return out;
}

export function serviceLinks(service, cityHref) {
  return [
    [`Price your ${service.shortName.toLowerCase()} with the `, est, ' before you call.'],
    ...(cityHref ? [['Local rates are on the ', link(cityHref.label, cityHref.href), ' page.']] : []),
    [`Compare moves between cities on the `, link('intercity routes page', routesHubPath), '.'],
  ];
}
