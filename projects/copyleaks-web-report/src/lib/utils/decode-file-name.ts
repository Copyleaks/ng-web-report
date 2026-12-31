/** An escape cut in the middle at the end of the text: `%` or `%D`. */
const CUT_ESCAPE_AT_END = /%[0-9a-f]?$/i;

/** One whole escape at the end of the text: `%D7`. */
const ESCAPE_AT_END = /%[0-9a-f]{2}$/i;

/** How many whole escapes of a cut UTF-8 character (up to 4 bytes) can be left at the end of the text. */
const MAX_CUT_CHARACTER_ESCAPES = 3;

const tryDecode = (value: string): string | undefined => {
	try {
		return decodeURIComponent(value);
	} catch {
		return undefined;
	}
};

/**
 * Decodes a percent-encoded file name and never throws. The scan's file name is cut to a fixed length after it was
 * encoded, so a long non-English name can end in the middle of a character: that character is dropped. A name that is
 * not percent-encoded (e.g. `100% done.pdf`) is returned as it is.
 */
export const decodeFileName = (fileName: string): string => {
	const decoded = tryDecode(fileName);
	if (decoded !== undefined) return decoded;

	let withoutCutCharacter = fileName.replace(CUT_ESCAPE_AT_END, '');
	for (let removed = 0; removed <= MAX_CUT_CHARACTER_ESCAPES; removed++) {
		const decodedPart = tryDecode(withoutCutCharacter);
		// Nothing was decoded: the name is not percent-encoded, its last `%` is part of the name.
		if (decodedPart !== undefined) return decodedPart === withoutCutCharacter ? fileName : decodedPart;
		withoutCutCharacter = withoutCutCharacter.replace(ESCAPE_AT_END, '');
	}
	return fileName;
};
