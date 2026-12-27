/** An element the page is sure to have. */
export function element<T extends Element = Element>(id: string): T {
	const found = document.querySelector<T>(`#${id}`);
	if (!found) throw new Error(`The page has no #${id}`);
	return found;
}
