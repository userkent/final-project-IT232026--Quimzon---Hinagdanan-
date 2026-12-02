// FILE PURPOSE: Syntax module: identifies code tokens and opens a specific explanation when a token is clicked.
// CONTEXT-AWARE SYNTAX EXPLAINER
// Turns code into accessible clickable tokens. Each token is explained using
// its language and nearby syntax, not one generic definition for every word.
const LANGUAGE_KEYWORDS = {
  C: "auto break case char const continue default do double else enum extern float for goto if inline int long register restrict return short signed sizeof static struct switch typedef union unsigned void volatile while",
  "C++":
    "alignas auto bool break case catch char class const constexpr continue decltype default delete do double else enum explicit export extern false float for friend goto if inline int long namespace new noexcept nullptr operator private protected public register return short signed sizeof static struct switch template this throw true try typedef typename union unsigned using virtual void volatile while",
  Java: "abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for if implements import instanceof int interface long native new package private protected public return short static strictfp super switch synchronized this throw throws transient try void volatile while var record",
  JavaScript:
    "async await break case catch class const continue debugger default delete do else export extends false finally for function if import in instanceof let new null return static super switch this throw true try typeof undefined var void while yield",
  Python:
    "and as assert async await break class continue def del elif else except False finally for from global if import in is lambda nonlocal not or pass raise return True try while with yield None",
  PHP: "abstract and array as break callable case catch class clone const continue declare default do echo else elseif empty enddeclare endfor endforeach endif endswitch endwhile eval exit extends final finally for foreach function global if implements include include_once instanceof interface isset list namespace new or print private protected public require require_once return static switch throw trait try unset use var while xor yield",
  SQL: "ADD AFTER ALL ALTER AND ANY AS ASC BEGIN BETWEEN BY CASE CAST CHECK COMMIT CREATE CROSS CURRENT_DATE CURRENT_TIMESTAMP DATABASE DEFAULT DELETE DESC DISTINCT DROP ELSE END EXISTS FOREIGN FROM FULL GROUP HAVING IN INDEX INNER INSERT INTERSECT INTO IS JOIN KEY LEFT LIKE LIMIT NOT NULL OFFSET ON OR ORDER OUTER OVER PARTITION PRIMARY REFERENCES RIGHT ROLLBACK ROW ROWS SELECT SET TABLE THEN TOP TRANSACTION TRIGGER UNION UNIQUE UPDATE USE VALUES WHEN WHERE WITH",
};

// Lists common data types and built-in types for each language.
const TYPE_WORDS = {
  C: "int char float double void short long signed unsigned _Bool size_t FILE",
  "C++":
    "int char float double void bool short long signed unsigned std string vector unordered_map unique_ptr shared_ptr optional thread mutex lock_guard exception auto size_t",
  Java: "byte short int long float double boolean char void String Object Integer Double Boolean Scanner ArrayList HashMap List Map Optional Comparator CompletableFuture NumberFormatException Exception RuntimeException Thread System Math Arrays Collections Objects Files Path Class",
  JavaScript:
    "String Number Boolean BigInt Symbol Object Array Function Promise Map Set Date RegExp Error",
  Python:
    "int float complex bool str list tuple dict set frozenset bytes bytearray object type Exception ValueError TypeError KeyError FileNotFoundError OSError",
  PHP: "int float string bool array object callable iterable mixed void never Throwable Exception RuntimeException",
};

// Finds code pieces such as words, strings, numbers, operators, and symbols.
const TOKEN_PATTERN =
  /(\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->|\/\/[^\n]*|<\?php|<\?=|\?>|&(?:#\d+|#x[\da-f]+|[a-z][\w]+);|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\$[A-Za-z_][\w]*|@[A-Za-z_-][\w-]*|\b\d+(?:\.\d+)?\b|[A-Za-z_][A-Za-z0-9_]*|===|!==|==|!=|<=|>=|=>|\+\+|--|\+=|-=|\*=|\/=|&&|\|\||<<|>>|->|::|[+\-*/%=<>!&|^~?:]|[{}()[\];,.#/@])/gi;

// Contains simple explanations for common operators.
const WORD_OPERATORS = {
  "=": [
    "Assignment operator",
    "The assignment operator stores the value on its right in the variable or target on its left.",
  ],
  "+": [
    "Addition operator",
    "The plus sign adds two numeric values. In languages such as JavaScript and Java, it can also join text values.",
  ],
  "-": [
    "Subtraction operator",
    "The minus sign subtracts the right-hand value from the left-hand value. Before a single number, it can mark a negative value.",
  ],
  "*": [
    "Multiplication operator",
    "The asterisk multiplies two numeric values. In some contexts it also has pointer or unpacking meaning, depending on the language.",
  ],
  "/": [
    "Division operator",
    "The slash divides the left-hand value by the right-hand value. The result type depends on the language and operand types.",
  ],
  "%": [
    "Remainder operator",
    "The percent sign gives the remainder after division. It is often used to test repeating patterns, such as even and odd numbers.",
  ],
  "==": [
    "Equality comparison",
    "This operator checks whether two values are equal using the language's equality rules. It does not assign a value.",
  ],
  "===": [
    "Strict equality comparison",
    "In JavaScript, this checks equality without converting the operands to a common type first.",
  ],
  "!=": [
    "Inequality comparison",
    "This operator checks whether two values are not equal using the language's equality rules.",
  ],
  "!==": [
    "Strict inequality comparison",
    "In JavaScript, this checks whether values differ or have different types without first coercing them.",
  ],
  ">": [
    "Greater-than comparison",
    "This operator is true when the value on the left is greater than the value on the right. In markup, it can instead close an HTML tag.",
  ],
  "<": [
    "Less-than comparison or markup delimiter",
    "In a programming expression it compares values. In HTML it begins a tag, and in some languages it also appears in generic or template syntax.",
  ],
  ">=": [
    "Greater-than-or-equal comparison",
    "This operator checks whether the left value is greater than or equal to the right value.",
  ],
  "<=": [
    "Less-than-or-equal comparison",
    "This operator checks whether the left value is less than or equal to the right value.",
  ],
  "&&": [
    "Logical AND",
    "Combines two conditions. The result is true only when both conditions are true in languages that use this operator.",
  ],
  "||": [
    "Logical OR",
    "Combines two conditions. The result is true when at least one condition is true in languages that use this operator.",
  ],
  "!": [
    "Logical NOT",
    "Reverses a Boolean condition: true becomes false and false becomes true.",
  ],
  "++": [
    "Increment operator",
    "Adds one to a variable. Whether the old or new value is produced depends on whether it is used before or after the variable.",
  ],
  "--": [
    "Decrement operator",
    "Subtracts one from a variable. Its prefix or postfix position affects the value produced by the expression.",
  ],
  "+=": [
    "Add-and-assign operator",
    "Adds the right-hand value to the current value of the left-hand variable, then stores the result back in that variable.",
  ],
  "-=": [
    "Subtract-and-assign operator",
    "Subtracts the right-hand value from the current variable value and stores the result back.",
  ],
  "*=": [
    "Multiply-and-assign operator",
    "Multiplies the current variable value by the right-hand value and stores the product.",
  ],
  "/=": [
    "Divide-and-assign operator",
    "Divides the current variable value by the right-hand value and stores the quotient.",
  ],
  "=>": [
    "Arrow syntax",
    "In JavaScript this forms an arrow function; in PHP it can define an arrow function; in other contexts its meaning depends on the language.",
  ],
  "->": [
    "Member access operator",
    "In C and C++, this accesses a member through a pointer. In PHP, it accesses an object's property or method.",
  ],
  "::": [
    "Scope resolution operator",
    "In C++ and PHP, this accesses a name associated with a class or namespace rather than an ordinary object member.",
  ],
  "&": [
    "Address or bitwise operator",
    "Its meaning depends on context: in C/C++ it can obtain an address or combine bits; in PHP it can indicate a reference; in HTML text it begins an entity.",
  ],
};

// Contains explanations for punctuation marks used in code.
const PUNCTUATION = {
  "(": [
    "Opening parenthesis",
    "Begins a group or an argument/condition list, such as the parameters inside a function call.",
  ],
  ")": [
    "Closing parenthesis",
    "Ends the group or argument/condition list that began with an opening parenthesis.",
  ],
  "{": [
    "Opening brace",
    "Begins a block or grouped structure. The exact structure may be a function, conditional, class, object literal, or CSS rule.",
  ],
  "}": [
    "Closing brace",
    "Ends the block or grouped structure that began with an opening brace.",
  ],
  "[": [
    "Opening square bracket",
    "Begins an array/list declaration, index access, or attribute-like structure, depending on the language.",
  ],
  "]": [
    "Closing square bracket",
    "Ends an array/list declaration or index expression.",
  ],
  ";": [
    "Statement terminator or separator",
    "In C-family languages, Java, JavaScript, PHP, and SQL, this commonly marks the end of a statement. Its use is optional or different in some languages.",
  ],
  ",": [
    "Comma separator",
    "Separates items such as function arguments, array values, parameters, or selected columns.",
  ],
  ".": [
    "Member access or selector marker",
    "In many programming languages it accesses a property or method. In CSS it can begin a class selector.",
  ],
  ":": [
    "Colon delimiter",
    "Its role depends on context: it can introduce a block in Python, separate a CSS property from its value, label a case, or appear in a conditional expression.",
  ],
  "?": [
    "Conditional or optional marker",
    "Its meaning depends on the language: it may begin a ternary expression, mark a nullable type, or be part of optional syntax.",
  ],
  "#": [
    "Hash marker",
    "In CSS it begins an ID selector. In C/C++ it begins a preprocessor directive, and in some languages it starts a comment.",
  ],
  "/": [
    "Slash delimiter",
    "It can mean division, close an HTML tag when paired with angle brackets, or appear in a comment or regular expression.",
  ],
};

// Stores language-specific type information used during token checks.
const LANGUAGE_TYPES = {
  C: {
    int: "The C int type represents whole-number values. Its exact range is implementation-dependent, but it is intended for ordinary integer calculations.",
    char: "The C char type stores one character-sized integer value. It is commonly used for a character or one byte of text, and character arrays are used for C strings.",
    float:
      "The C float type stores an approximate real number with single-precision floating-point representation. It is useful when a decimal measurement is needed and double precision is not required.",
    double:
      "The C double type stores an approximate floating-point value with more precision than float on common implementations.",
    void: "The C void type indicates the absence of a value or an unspecified object type. A function returning void does not return a value.",
  },
  "C++": {
    int: "The C++ int type represents whole-number values used in integer calculations. Its exact range is implementation-dependent.",
    bool: "The C++ bool type stores one of two logical states: true or false. It is commonly used for conditions and status flags.",
    std: "std is the standard C++ namespace. Names such as std::string and std::cout belong to this namespace.",
    string:
      "std::string is the standard library string class. It manages text as a sequence of characters and provides operations such as concatenation and length checks.",
    vector:
      "std::vector is a standard-library container that stores elements in a contiguous, resizable sequence. It manages its own storage as elements are added or removed.",
  },
  Java: {
    system:
      "System is a Java class in the java.lang package. Its static members provide access to standard input, output, error streams, and other system facilities.",
    int: "The Java int primitive type stores a signed 32-bit whole number. It is commonly used for counters, ages, quantities, and other integer values.",
    string:
      "String is a Java class for representing text. A String object is immutable: operations that appear to change text create a new String value rather than changing the original object.",
    boolean:
      "The Java boolean primitive type stores either true or false. It is used for conditions, flags, and the results of comparisons.",
    char: "The Java char primitive type stores one UTF-16 code unit. It is often used for a single basic character, although some Unicode characters require more than one char.",
  },
  JavaScript: {
    string:
      "String is the built-in JavaScript text type and constructor. String values are immutable sequences of UTF-16 code units.",
    number:
      "Number is JavaScript's standard numeric type for integers and floating-point values. Very large integers may require BigInt instead.",
    boolean:
      "Boolean represents one of two logical values: true or false. These values control conditions and logical expressions.",
    array:
      "Array is an ordered collection that stores values at numbered indexes. JavaScript arrays can grow or shrink and can contain values of different types.",
    object:
      "Object is a collection of properties, where each property associates a key with a value. Objects are commonly used to group related data and behavior.",
  },
  Python: {
    int: "Python int represents an integer with arbitrary precision, so it can grow beyond a fixed 32-bit or 64-bit range (subject to available memory).",
    str: "Python str represents Unicode text. Strings are immutable, so operations such as replacement return a new string rather than changing the original.",
    list: "Python list is a mutable, ordered collection. It can hold different types of values, and items can be added, removed, or replaced.",
    tuple:
      "Python tuple is an ordered collection that cannot be changed after creation. It is useful for grouping values that should remain fixed.",
    dict: "Python dict stores key-value pairs. A key is used to look up its associated value, making dictionaries useful for structured records and fast lookups.",
    set: "Python set stores unique, hashable values without a guaranteed positional order. It is useful for removing duplicates and performing set operations.",
  },
  PHP: {
    int: "PHP int represents an integer value. Its size depends on the platform, and it is used for whole-number calculations and identifiers.",
    string:
      "PHP string is a sequence of bytes used to represent text. PHP provides many functions for searching, replacing, splitting, and formatting strings.",
    array:
      "A PHP array is an ordered map that can use integer or string keys. It can act as a list, dictionary, stack, or collection.",
    bool: "PHP bool represents true or false and is commonly used in conditions and function results.",
  },
};

// Turns the keyword list for one language into an array for searching.
const listWords = (language) =>
  (LANGUAGE_KEYWORDS[language] || "").toLowerCase().split(/\s+/);
// Turns the type list for one language into an array for searching.
const listTypes = (language) => (TYPE_WORDS[language] || "").split(/\s+/);

// Checks whether a selected token is text inside quotation marks.
const isQuotedToken = (token) =>
  (token.startsWith('"') && token.endsWith('"')) ||
  (token.startsWith("'") && token.endsWith("'")) ||
  (token.startsWith("`") && token.endsWith("`"));

// Identifies whether an HTML token is a tag, attribute, or attribute value.
const getHtmlTokenRole = (token, code, index) => {
  const before = code.slice(0, index);
  const opening = before.lastIndexOf("<");
  const closing = before.lastIndexOf(">");
  const insideTag = opening > closing;
  if (token === "=" && insideTag) {
    return {
      category: "HTML attribute separator",
      definition:
        "The equals sign separates an HTML attribute name from the value assigned to it. It is not a programming-variable assignment in this markup context.",
      purpose:
        "Here it tells the browser that the quoted or unquoted text immediately after it is the value for the attribute before it.",
    };
  }
  if (token === "<" || token === ">" || token === "/") {
    return {
      category: "HTML markup delimiter",
      definition:
        token === "<"
          ? "The less-than sign begins an HTML tag or declaration."
          : token === ">"
            ? "The greater-than sign ends an HTML opening or closing tag."
            : "A slash marks a closing tag, or marks a void element's self-closing style in some markup formats.",
      purpose:
        "This punctuation tells the HTML parser where element markup begins or ends.",
    };
  }
  if (token.toLowerCase() === "doctype") {
    return {
      category: "Document type declaration",
      definition:
        "DOCTYPE identifies the document as HTML and tells browsers to use standards mode when the HTML5 declaration is used.",
      purpose:
        "It appears at the beginning of an HTML document, before the html element.",
    };
  }
  if (insideTag && /^[A-Za-z][\w:-]*$/.test(token)) {
    if (/=\s*$/.test(before)) {
      const attribute = before.match(/([\w:-]+)\s*=\s*$/)?.[1] || "attribute";
      return {
        category: "HTML unquoted attribute value",
        definition: `${token} is the unquoted value assigned to the ${attribute} attribute. HTML permits unquoted values when they do not contain spaces or certain reserved characters.`,
        purpose: `The browser reads ${token} as the ${attribute} setting for the current element.`,
      };
    }
    const tagStart = code
      .slice(opening + 1)
      .match(/^\s*\/?\s*([A-Za-z][\w:-]*)/);
    const tagName = tagStart?.[1] || "";
    const tokenOffset = index - opening - 1;
    const tagNameOffset = code.slice(opening + 1).indexOf(tagName);
    const after = code.slice(index + token.length).trimStart();
    if (tokenOffset === tagNameOffset) {
      return {
        category: "HTML element tag",
        definition: `<${token}> is an HTML tag name. It tells the browser what kind of element is being described, such as a link, heading, image, or section.`,
        purpose: `In this snippet, the tag identifies the ${token} element. The attributes and content around it determine the element's details.`,
      };
    }
    if (after.startsWith("=")) {
      return {
        category: "HTML attribute",
        definition: `${token} is an attribute name in the current HTML tag. An attribute supplies extra information or configures the element.`,
        purpose: `Here, ${token} assigns a setting or piece of information to the <${tagName}> element.`,
      };
    }
    return {
      category: "HTML tag or attribute name",
      definition: `${token} is a name inside an HTML tag. Its exact role depends on whether it identifies the element or supplies an attribute.`,
      purpose: `In this example, it appears inside the <${tagName || "element"}> start tag.`,
    };
  }
  if (isQuotedToken(token) && insideTag && /\w+\s*=\s*$/.test(before)) {
    const attribute = before.match(/([\w:-]+)\s*=\s*$/)?.[1] || "attribute";
    return {
      category: "HTML attribute value",
      definition: `This quoted text is the value assigned to the ${attribute} attribute. The value tells the browser the specific setting or resource to use.`,
      purpose: `The browser reads this value as the ${attribute} setting for the current element.`,
    };
  }
  if (!insideTag && /^[A-Za-z_][\w-]*$/.test(token)) {
    return {
      category: "HTML text content",
      definition: `${token} is text content between HTML tags, not a tag or an attribute. Text content is what the element displays or exposes to the page's content structure.`,
      purpose:
        "The browser presents this text as part of the element's content.",
    };
  }
  return null;
};

// Identifies CSS selectors, property names, and property values.
const getCssTokenRole = (token, code, index) => {
  const before = code.slice(0, index);
  const lastOpen = before.lastIndexOf("{");
  const lastClose = before.lastIndexOf("}");
  const insideBlock = lastOpen > lastClose;
  const currentPart = before.slice(Math.max(lastOpen, lastClose) + 1);
  const after = code.slice(index + token.length).trimStart();
  if (
    token === "#" &&
    insideBlock &&
    currentPart.includes(":") &&
    /^#[0-9a-f]{3,8}\b/i.test(code.slice(index))
  ) {
    return {
      category: "CSS hexadecimal color marker",
      definition:
        "The hash begins a hexadecimal color value in CSS. The digits or letters after it encode the red, green, and blue channels, with an optional alpha channel in supported forms.",
      purpose:
        "Here it tells the browser to interpret the following hexadecimal characters as a color value, not as an ID selector.",
    };
  }
  if (
    before.trimEnd().endsWith("#") &&
    insideBlock &&
    currentPart.includes(":") &&
    /^[0-9a-f]{3,8}$/i.test(token)
  ) {
    return {
      category: "CSS hexadecimal color value",
      definition: `${token} is the hexadecimal part of a CSS color literal. It encodes the color channels; the preceding # marks it as hexadecimal notation.`,
      purpose: `The browser interprets #${token} as the color assigned to the CSS property before the colon.`,
    };
  }
  if (before.trimEnd().endsWith("#") && /^[A-Za-z_][\w-]*$/.test(token)) {
    return {
      category: "CSS ID selector name",
      definition: `${token} is the identifier following the # marker in a CSS ID selector. It targets the HTML element whose id attribute has this exact value.`,
      purpose: `The selector #${token} matches the element with id="${token}"; it does not select an element by its class.`,
    };
  }
  if (token.startsWith("@")) {
    return {
      category: "CSS at-rule",
      definition: `${token} is a CSS at-rule. At-rules introduce instructions that affect how CSS rules are interpreted, grouped, or applied.`,
      purpose:
        "The browser interprets this as a stylesheet-level instruction, such as a media query, import, or layer declaration.",
    };
  }
  if (insideBlock && after.startsWith(":")) {
    return {
      category: "CSS property",
      definition: `${token} is a CSS property name. Properties select which visual or layout characteristic a declaration will control.`,
      purpose: `The colon after ${token} separates the property name from the value that will be assigned to it.`,
    };
  }
  if (insideBlock && currentPart.includes(":")) {
    return {
      category: "CSS property value",
      definition: `${token} is part of a CSS property value. Values specify the setting that the browser applies to the property.`,
      purpose:
        "The browser uses this value to calculate the appearance or layout of the selected elements.",
    };
  }
  if (!insideBlock && /^[A-Za-z_][\w-]*$/.test(token)) {
    return {
      category: "CSS selector",
      definition: `${token} is part of a CSS selector. A selector identifies which HTML elements should receive the declarations in the following rule block.`,
      purpose:
        "The selector is matched against the document before the browser applies the rule's properties.",
    };
  }
  return null;
};

// Identifies SQL commands, clauses, table names, and column names.
const getSqlTokenRole = (token, code, index) => {
  const before = code.slice(0, index);
  const previous = before.trimEnd();
  const upperBefore = previous.toUpperCase();
  const after = code.slice(index + token.length).trimStart();
  const isIdentifier = /^[A-Za-z_][\w$]*$/.test(token);
  if (!isIdentifier) return null;

  // A name following a relation/object-creation clause is a table or object name,
  // even when SELECT/WHERE appeared earlier in the same statement.
  const relation = upperBefore.match(
    /\b(FROM|JOIN|UPDATE|INTO|TABLE|REFERENCES|ON)\s*$/,
  );
  if (relation) {
    return {
      category:
        relation[1] === "TABLE" && /\bCREATE\s+TABLE\s*$/i.test(previous)
          ? "SQL table name being created"
          : relation[1] === "ON"
            ? "SQL table or join source identifier"
            : "SQL table identifier",
      definition: `${token} names a database table or related source in this position. A table stores records in rows, with each column representing a field in those records.`,
      purpose: `The query refers to ${token} as the data source or database object for the ${relation[1]} clause.`,
    };
  }

  if (/\bCREATE\s+(INDEX|TRIGGER|VIEW|DATABASE|SCHEMA)\s*$/i.test(previous)) {
    const objectType = previous
      .match(/\bCREATE\s+(INDEX|TRIGGER|VIEW|DATABASE|SCHEMA)\s*$/i)[1]
      .toLowerCase();
    return {
      category: `SQL ${objectType} name`,
      definition: `${token} is the name assigned to the new database ${objectType}. It identifies the object so it can be managed or referenced later.`,
      purpose: `The CREATE statement gives the new ${objectType} the identifier ${token}.`,
    };
  }

  if (/\bWITH\s*$/i.test(previous) && /^AS\b/i.test(after)) {
    return {
      category: "SQL common table expression name",
      definition: `${token} is the name assigned to a common table expression (CTE). A CTE is a temporary named query result introduced by WITH and available to the statement that follows.`,
      purpose: `The query can refer to ${token} later in the statement as a named result source.`,
    };
  }

  if (
    /^(?:INTEGER|INT|BIGINT|SMALLINT|TEXT|VARCHAR|CHAR|BOOLEAN|DATE|DATETIME|REAL|NUMERIC|DECIMAL|BLOB)\b/i.test(
      after,
    )
  ) {
    return {
      category: "SQL column name",
      definition: `${token} is a column name in a table definition. A column represents one named field, and the data type that follows specifies what kind of values that field can store.`,
      purpose: `The database will use ${token} as the field name for values stored in each row.`,
    };
  }

  if (/\bAS\s*$/i.test(previous)) {
    return {
      category: "SQL alias",
      definition: `${token} is an alias: a temporary name given to a table or result expression within this query. An alias does not rename the stored database object.`,
      purpose: `The query uses ${token} as a shorter or clearer name for the expression immediately before AS.`,
    };
  }

  if (
    /\b(?:INTEGER|INT|BIGINT|SMALLINT|TEXT|VARCHAR|CHAR|BOOLEAN|DATE|DATETIME|REAL|NUMERIC|DECIMAL|BLOB)\s*$/i.test(
      previous,
    )
  ) {
    return {
      category: "SQL column constraint or following identifier",
      definition: `${token} follows a SQL data type or column definition. In this position it may be a column constraint or an additional schema keyword; the next token helps establish its exact role.`,
      purpose:
        "It continues the table-column definition rather than naming an ordinary value in a query expression.",
    };
  }

  if (
    /\b(?:INSERT\s+INTO\s+[A-Za-z_]\w*|CREATE\s+TABLE\s+[A-Za-z_]\w*)\s*\([^)]*$/i.test(
      previous,
    )
  ) {
    return {
      category: "SQL column name",
      definition: `${token} is a column identifier in a table definition or INSERT column list. A column is a named field that can hold a value for each row in the table.`,
      purpose: `This name identifies the field that will be created or receive a value in the INSERT statement.`,
    };
  }

  if (after.startsWith("(") && !/\b(?:IN|EXISTS)\s*$/i.test(previous)) {
    return {
      category: "SQL function name",
      definition: `${token} is being used as a SQL function. A function calculates or returns a value from its arguments or from the rows being processed.`,
      purpose: `The parentheses after ${token} contain its arguments; for example, COUNT(*) counts rows and AVG(score) calculates an average.`,
    };
  }

  if (/\breturn\s*$/.test(previous)) {
    return {
      category: "Returned variable or field reference",
      definition: `${token} is the value being returned by the current method or function. It is an existing variable or field reference, not a new declaration at this position.`,
      purpose: `The return statement sends the current value of ${token} back to the code that called this method or function.`,
    };
  }
  if (previous.endsWith(".")) {
    return {
      category: "Qualified SQL column name",
      definition: `${token} is a column or field referenced through a table name or alias before the dot. Qualifying a column makes clear which source it belongs to when a query uses multiple tables.`,
      purpose: `The query reads the ${token} field from the table or alias immediately before the dot.`,
    };
  }

  if (
    /\b(?:SELECT|WHERE|ON|BY|SET|ORDER\s+BY|GROUP\s+BY|PARTITION\s+BY|HAVING)\b/i.test(
      previous,
    )
  ) {
    return {
      category: /\bWHERE\b/i.test(previous)
        ? "SQL filter column"
        : /\b(?:ORDER\s+BY|GROUP\s+BY|PARTITION\s+BY)\b/i.test(previous)
          ? "SQL grouping or sorting column"
          : /\bSET\b/i.test(previous)
            ? "SQL update column"
            : /\bON\b/i.test(previous)
              ? "SQL join-condition column"
              : "SQL selected column or expression",
      definition: `${token} is a database column identifier used in the current SQL clause. A column is a named field in a table; the clause determines whether the query selects it, filters by it, sorts by it, groups by it, or updates it.`,
      purpose: `Here the SQL statement reads or changes the ${token} field according to the clause immediately before it.`,
    };
  }

  if (/\b(?:GROUP\s+BY|ORDER\s+BY|PARTITION\s+BY)\s*$/i.test(previous)) {
    return {
      category: "SQL grouping or ordering column",
      definition: `${token} is the column used to divide rows into groups or determine their sort order.`,
      purpose: `The database uses the values in ${token} to group or order the result rows.`,
    };
  }

  if (/\b(?:FROM|JOIN)\s+[A-Za-z_]\w*\s*$/i.test(previous) && isIdentifier) {
    return {
      category: "SQL table alias or following identifier",
      definition: `${token} is an identifier immediately following a table source. It may be a table alias or a following clause component depending on the rest of the query.`,
      purpose: `It labels or qualifies the table source used by the query.`,
    };
  }

  return null;
};

// Uses nearby code to work out what a variable or identifier represents.
const inferIdentifierRole = (token, language, code, index) => {
  const before = code.slice(0, index);
  const previous = before.trimEnd();
  const after = code.slice(index + token.length).trimStart();
  const lower = token.toLowerCase();
  const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const identifierPattern = new RegExp(`\\b${escaped}\\b`);
  const isArrowParameter =
    /^=>/.test(after) || (language === "Java" && /^->/.test(after));
  const isPythonLambdaParameter =
    language === "Python" && /\blambda\s*$/.test(previous);
  const isPhpNamespaceSegment =
    language === "PHP" && /\bnamespace\s*(?:[A-Za-z_]\w*\\)*$/i.test(previous);
  const isPythonImport =
    language === "Python" && /\b(?:import|from)\s*$/i.test(previous);
  const isPythonWithTarget =
    language === "Python" && /\bwith\b[^:]*\bas\s*$/i.test(previous);
  const isPythonComprehensionVariable =
    language === "Python" &&
    new RegExp(`\\bfor\\s+${escaped}\\s+in\\b`).test(code);
  const isInsidePythonLoopHeader =
    language === "Python" && /\bfor\s*$/.test(previous) && /\bin\b/.test(after);

  if (language === "C" && /^[fF]$/.test(token) && /\d+\.\d+$/.test(previous)) {
    return {
      category: "Floating-point literal suffix",
      definition:
        "The f suffix tells the C compiler to treat the decimal literal as a float constant rather than the default double constant.",
      purpose:
        "Here it makes the number a single-precision floating-point value that can be stored in a float variable.",
    };
  }
  if (
    (language === "C" || language === "C++") &&
    /\btypedef\s+struct\s+[A-Za-z_]\w*\s*$/.test(previous)
  ) {
    return {
      category: "Type alias name",
      definition: `${token} is the new type alias introduced by this typedef declaration. It gives an existing structure type a shorter name for later declarations.`,
      purpose: `After the declaration, code can use ${token} as an alias for the structure type.`,
    };
  }
  if (
    (language === "C" || language === "C++") &&
    /\b(?:struct|class)\s+[A-Za-z_]\w*\s*:\s*(?:public|private|protected)\s*$/.test(
      previous,
    )
  ) {
    return {
      category: "Base class or type name",
      definition: `${token} is the base class named in an inheritance declaration. A derived class inherits accessible members and behavior from its base class.`,
      purpose: `The new class inherits from ${token}, allowing it to reuse or extend that type's behavior.`,
    };
  }
  if (
    (language === "Java" || language === "C++") &&
    /\b(?:extends|implements)\s*$/.test(previous)
  ) {
    const isInterface = /\bimplements\s*$/.test(previous);
    return {
      category: isInterface ? "Implemented interface" : "Base class name",
      definition: isInterface
        ? `${token} is an interface that the current class promises to implement. The class must provide the interface's required behavior.`
        : `${token} is the parent class from which the current class inherits accessible behavior.`,
      purpose: `The declaration connects the current class to ${token} through inheritance or an interface contract.`,
    };
  }
  if (isPhpNamespaceSegment) {
    return {
      category: "PHP namespace name",
      definition: `${token} is a segment of the namespace declared for this PHP file. A namespace groups related classes, functions, and constants so names from different parts of an application do not collide.`,
      purpose: `This segment helps form the fully qualified namespace used to organize the PHP code.`,
    };
  }
  if (isPythonImport) {
    return {
      category: "Imported Python module",
      definition: `${token} is a module or package name used by an import statement. A module groups reusable Python code, such as functions, classes, and constants.`,
      purpose: `The import statement makes the module's names available so this file can use its functionality.`,
    };
  }
  if (isPythonWithTarget) {
    return {
      category: "Context-manager variable",
      definition: `${token} is the local name bound to the resource returned by the context-manager expression. It can be used inside the indented with block, and the context manager performs its cleanup when the block exits.`,
      purpose: `Here ${token} refers to the managed resource, such as the file opened by open().`,
    };
  }
  if (isPythonLambdaParameter) {
    return {
      category: "Lambda parameter",
      definition: `${token} is an input parameter of this Python lambda expression. A lambda is a short anonymous function, and its parameter receives the value supplied when the function is called.`,
      purpose: `The expression after the colon uses ${token} as the input value.`,
    };
  }
  if (isPythonComprehensionVariable) {
    return {
      category: isInsidePythonLoopHeader
        ? "Comprehension iteration variable"
        : "Comprehension value reference",
      definition: `${token} is the iteration name used by this list comprehension. The for clause binds it to each item from the iterable, and the expression before the for clause uses that current item to build the resulting list.`,
      purpose: `Each time the comprehension processes an item, the expression uses ${token} to calculate the value added to the new list.`,
    };
  }
  if (
    language === "Python" &&
    /\bdef\s+[A-Za-z_]\w*\s*\([^)]*$/.test(previous)
  ) {
    return {
      category: "Function parameter",
      definition: `${token} is a parameter in this Python function definition. Parameters are the named inputs that receive values when the function is called; Python does not require you to write their types in a basic function definition.`,
      purpose: `The function body can use ${token} to work with the corresponding value supplied by the caller.`,
    };
  }
  if (
    language === "Python" &&
    /\bfor\s+[A-Za-z_]\w*\s*,\s*$/.test(previous) &&
    /\bin\b/.test(after)
  ) {
    return {
      category: "Unpacked loop variable",
      definition: `${token} is another loop variable receiving part of each item unpacked by the Python for statement. This is useful when an iterable yields pairs or tuples.`,
      purpose: `Here ${token} receives the corresponding part of each pair produced by enumerate() or another iterable.`,
    };
  }
  if (language === "PHP" && /\bimplements\s*$/.test(previous)) {
    return {
      category: "Implemented PHP interface",
      definition: `${token} is the interface that the PHP class promises to implement. An interface declares method requirements; the class supplies the implementations.`,
      purpose: `The class is declaring that its objects provide the operations required by ${token}.`,
    };
  }
  if (
    (language === "C" || language === "C++") &&
    /^\s*[+\-)]/.test(after) &&
    /\*\s*\(\s*$/.test(previous)
  ) {
    return {
      category: "Pointer variable reference",
      definition: `${token} is a pointer variable used inside a dereference expression. A pointer stores an address, and the unary * operator reads the object at that address.`,
      purpose: `The expression uses ${token} as the starting address and applies pointer arithmetic before dereferencing the resulting address.`,
    };
  }
  if (
    language === "C" &&
    /\(\s*\*\s*[A-Za-z_]\w*\s*\)\s*\([^)]*\)\s*=\s*$/.test(previous)
  ) {
    return {
      category: "Function designator assigned to pointer",
      definition: `${token} is the name of a function whose address is being assigned to a function-pointer variable. A function pointer stores the address of a function with a compatible parameter and return type.`,
      purpose: `The assignment makes the function pointer refer to ${token}, allowing the operation to be called indirectly through that pointer.`,
    };
  }
  if (
    language === "C++" &&
    /\b(?:cin|cout|cerr|clog)\s*>>?\s*$/.test(previous) &&
    after.startsWith(";")
  ) {
    return {
      category: "Input target variable",
      definition: `${token} is the variable that receives the value extracted from the C++ input stream. The stream extraction operator >> reads formatted input and stores it in this target.`,
      purpose: `When the input expression runs, the value typed by the user is placed in ${token}.`,
    };
  }
  if (language === "C++" && /\bstd::vector\s*<[^>]+>\s*$/.test(previous)) {
    return {
      category: "Vector variable",
      definition: `${token} is the variable name for a std::vector object. A vector is a resizable sequence whose elements all have the type specified between the angle brackets.`,
      purpose: `The name ${token} refers to the vector that stores the sequence of values and can be accessed with its member functions.`,
    };
  }
  if (language === "C++" && /\b(?:for\s*\([^)]*:\s*)/.test(previous)) {
    return {
      category: "Range-based loop source",
      definition: `${token} is the range or collection that a C++ range-based for loop will visit. The loop obtains each element from this sequence and assigns it to the loop variable.`,
      purpose: `The loop iterates over the elements contained in ${token}.`,
    };
  }
  if (
    language === "JavaScript" &&
    /\b(?:const|let|var)\s+\{[^}]*\}\s*=\s*$/.test(previous)
  ) {
    return {
      category: "Destructuring source object",
      definition: `${token} is the object on the right side of a JavaScript destructuring assignment. Its properties are read and placed into the local bindings listed inside the braces.`,
      purpose: `The destructuring expression reads properties such as name and age from ${token}.`,
    };
  }
  if (language === "JavaScript" && /\b[A-Za-z_]\w*\s*=>\s*$/.test(previous)) {
    return {
      category: "Arrow-function expression reference",
      definition: `${token} is an identifier used inside an arrow-function body. The parameter was declared immediately before the arrow, and this occurrence reads or uses its value.`,
      purpose: `The arrow function uses ${token} to calculate the value returned or perform the operation in its body.`,
    };
  }
  const isJsBuiltinObject =
    language === "JavaScript" &&
    /^(console|JSON|Math|Promise|Array|Object|Date|document|window)$/.test(
      token,
    );
  const isPythonModuleName =
    language === "Python" &&
    /^(math|itertools|multiprocessing|pathlib|os|sys|json|re|datetime|collections)$/.test(
      token,
    );
  if (isJsBuiltinObject && (after.startsWith(".") || !previous)) {
    const descriptions = {
      console:
        "console is the browser/JavaScript debugging object. Its methods, such as log(), warn(), and error(), write diagnostic messages to the developer console.",
      JSON: "JSON is the built-in JavaScript object that provides methods for converting between JavaScript values and JSON text.",
      Math: "Math is the built-in JavaScript object containing mathematical constants and functions such as Math.round() and Math.random().",
      Promise:
        "Promise is the built-in JavaScript object used to represent the eventual success or failure of an asynchronous operation.",
      Array:
        "Array is the built-in JavaScript object and constructor for array values, with methods for creating and working with ordered collections.",
      Object:
        "Object is the built-in JavaScript object that provides common object operations and the base behavior inherited by ordinary objects.",
      Date: "Date is the built-in JavaScript object for representing dates and times.",
      document:
        "document is the browser's object representing the current HTML document. It provides methods for finding and changing page elements.",
      window:
        "window is the browser's global window object. It exposes browser features and the current page's global environment.",
    };
    return {
      category: "Built-in JavaScript object or browser API",
      definition: descriptions[token],
      purpose: `Here ${token} is the built-in object that provides the property or method used by the following expression.`,
    };
  }
  if (
    ["JavaScript", "Java", "C++", "Python"].includes(language) &&
    (!previous || /(?:=|\bawait)\s*$/.test(previous)) &&
    (after.startsWith(".") || (language === "C++" && after.startsWith("->"))) &&
    !isJsBuiltinObject &&
    !isPythonModuleName
  ) {
    const collectionMethods =
      /\.(?:map|filter|reduce|forEach|sort|stream|begin|end|add|remove|push|pop|observe|abort|addEventListener)\s*\(/.exec(
        after,
      );
    return {
      category: collectionMethods
        ? "Object or collection receiver"
        : "Object or variable reference",
      definition: `${token} is the object or variable on which the following member access is performed. The dot selects a property or method belonging to that value.`,
      purpose: collectionMethods
        ? `The following ${collectionMethods[0].replace(/^\./, "").replace(/\($/, "")} operation is called on ${token}.`
        : `The expression accesses a member of ${token}.`,
    };
  }
  if (isPythonModuleName && after.startsWith(".")) {
    return {
      category: "Imported Python module reference",
      definition: `${token} is a module name used to access functionality provided by that Python module. A module groups related functions, classes, and constants.`,
      purpose: `The code uses the member following the dot to access an operation or object provided by ${token}.`,
    };
  }
  if (
    language === "JavaScript" &&
    /^[A-Z][A-Za-z0-9_]*$/.test(token) &&
    /\.prototype\b/.test(after)
  ) {
    return {
      category: "Constructor or class reference",
      definition: `${token} is a constructor or class name. Its prototype object contains properties and methods that instances created from that constructor can inherit.`,
      purpose: `The expression accesses ${token}.prototype to add or inspect behavior shared by its instances.`,
    };
  }

  if (language === "Python" && token === "self") {
    return {
      category: "Current instance reference",
      definition:
        "self is the conventional first parameter of an instance method in Python. It refers to the particular object on which the method was called; Python passes that instance automatically when the method is invoked through the object.",
      purpose:
        "Here self is used to read or update data belonging to the current object, such as self._age.",
    };
  }
  if (
    language === "JavaScript" &&
    /\b(?:const|let|var)\s+\{[^}]*$/.test(before) &&
    /\}\s*=/.test(after)
  ) {
    return {
      category: "Destructured property binding",
      definition: `${token} is a property name being extracted from an object by JavaScript destructuring. Unless a different local name is specified with a colon, the property name also becomes the local variable name.`,
      purpose: `The destructuring assignment reads the ${token} property from the object on the right and creates a local binding with that name.`,
    };
  }
  // A custom type can appear immediately before the variable name in a declaration.
  if (
    /^[A-Z][A-Za-z0-9_]*$/.test(token) &&
    /^[A-Za-z_][A-Za-z0-9_]*\s*=/.test(after)
  ) {
    return {
      category: "User-defined type name",
      definition: `${token} is a custom class or type name used to declare the type of the variable that follows. The type tells the program and reader what kind of value or object that variable is expected to represent.`,
      purpose: `Here ${token} is the declared type of the variable named immediately after it.`,
    };
  }
  // Typed declarations include user-defined and generic/container types, not only primitive types.
  if (
    /^(?:\s*[*&]\s*)?=/.test(after) &&
    /(?:\b[A-Za-z_][A-Za-z0-9_:]*(?:<[^;=]+>)?(?:\[\])?\s*(?:[*&]\s*)?)$/.test(
      previous,
    )
  ) {
    const typePrefix =
      previous.match(
        /([A-Za-z_][A-Za-z0-9_:]*(?:<[^;=]+>)?(?:\[\])?)(?:\s*[*&]\s*)?$/,
      )?.[1] || "declared type";
    return {
      category:
        language === "C" || language === "C++"
          ? "Variable or pointer declaration"
          : "Variable declaration",
      definition: `${token} is the variable name being declared after the type ${typePrefix}. The type describes what kind of value the variable can hold; the identifier is the name later code uses to access that value.`,
      purpose: `This declaration introduces ${token} as a variable of type ${typePrefix}.`,
    };
  }
  if (
    (language === "C" || language === "C++") &&
    /(?:\b(?:int|char|float|double|void|bool|long|short|unsigned|signed|const|auto|FILE|size_t)\s+[*&]+|\bFILE\s*)$/.test(
      previous,
    )
  ) {
    return {
      category: "Pointer variable declaration",
      definition: `${token} is the name of a pointer variable. The asterisk in the declaration indicates that the variable stores a memory address of an object of the declared type rather than storing that object's ordinary value directly.`,
      purpose: `Here ${token} is declared to hold the address of a value, such as the address returned by a memory-allocation function or the address of an existing variable.`,
    };
  }
  if (
    (language === "C++" || language === "Java") &&
    /(?:std::)?(?:unordered_map|map|vector|ArrayList|HashMap|List|Map|Set|HashSet)\s*<[^;=]+>\s*$/.test(
      previous,
    ) &&
    /^(?:=|;)/.test(after)
  ) {
    const typeName =
      previous
        .match(
          /(?:std::)?(?:unordered_map|map|vector|ArrayList|HashMap|List|Map|Set|HashSet)\s*<[^;=]+>\s*$/,
        )?.[0]
        .trim() || "collection type";
    return {
      category: "Collection variable declaration",
      definition: `${token} is the variable name being declared for a collection of type ${typeName}. The collection stores multiple values or key-value pairs, and the type arguments specify what kind of data it holds.`,
      purpose: `Later code uses ${token} to access, add, remove, or process the values stored in this collection.`,
    };
  }
  if (language === "Python" && !previous && /^\s*=/.test(after)) {
    return {
      category: "Python variable assignment target",
      definition: `${token} is a variable name on the left side of an assignment. Python creates the binding when this name is assigned for the first time, or updates the existing binding if it already exists.`,
      purpose: `The expression on the right is evaluated and its result is stored under the name ${token}.`,
    };
  }
  if (
    (language === "C" ||
      language === "C++" ||
      language === "Java" ||
      language === "JavaScript") &&
    !previous &&
    /^\s*=/.test(after)
  ) {
    return {
      category: "Variable assignment target",
      definition: `${token} is the variable being assigned a new value. Because this example does not show its original declaration, this occurrence is best read as an assignment target rather than proof that a new variable is declared here.`,
      purpose: `The expression on the right is evaluated and its value is stored in the existing variable ${token}.`,
    };
  }
  if (
    (language === "C" || language === "C++") &&
    /^\s*=/.test(after) &&
    /\b(?:realloc|malloc|calloc)\s*\(/.test(code)
  ) {
    return {
      category: "Pointer variable assignment target",
      definition: `${token} is a pointer variable receiving a memory address returned by a dynamic-allocation function. The pointer is used later to access the allocated memory and must be released when it is no longer needed.`,
      purpose: `Here the pointer is updated to refer to the memory block returned by the allocation call on the right.`,
    };
  }
  if (
    language === "Python" &&
    /\bclass\s+[A-Za-z_]\w*\s*:/s.test(before) &&
    /^\s*:\s*(?:int|str|float|bool|list|dict|tuple)\b/.test(after)
  ) {
    return {
      category: "Python class or dataclass field",
      definition: `${token} is an attribute field declared inside a Python class. In a dataclass, annotated fields are used to define the data stored by each instance and dataclasses can generate common methods from those declarations.`,
      purpose: `This field names one piece of data belonging to each instance of the class.`,
    };
  }
  if (/^[A-Z_][A-Z0-9_]*$/.test(token) && token.length > 1) {
    return {
      category: "Named constant or enum value",
      definition: `${token} is written in an all-capital naming style commonly used for constants, configuration flags, or enum values. Capitalization is a convention; the declaration determines whether it is actually constant.`,
      purpose:
        "In this example it represents a named value or flag rather than a language keyword.",
    };
  }

  if (/\b(class|struct|interface|enum|trait)\s*$/.test(previous)) {
    return {
      category: "Class or type name",
      definition: `${token} is the name being declared for a class, structure, interface, enum, or trait. The declaration creates a custom type that other code can refer to.`,
      purpose: `Other code can use ${token} when declaring compatible values or creating objects, depending on the language.`,
    };
  }
  if (/\b(function|def)\s*$/.test(previous)) {
    return {
      category: "Function name",
      definition: `${token} is the name of a function being declared. A function groups reusable instructions under a name so the program can call that behavior when needed.`,
      purpose: `The parameters and body that follow define the inputs and instructions associated with ${token}.`,
    };
  }

  const openParen = previous.lastIndexOf("(");
  const closeParen = previous.lastIndexOf(")");
  const insideParentheses = openParen > closeParen;
  const parameterPrefix = previous.slice(openParen + 1).trim();
  const hasTypedParameterPrefix =
    /(?:^|\s|[*&])(?:int|char|float|double|void|bool|boolean|String|long|short|byte|auto|[A-Z][A-Za-z0-9_]*)(?:\s*[*&]?)$/.test(
      parameterPrefix,
    );
  const declaredFunctionHeader =
    insideParentheses &&
    (/\b(?:function|def)\s+[A-Za-z_]\w*\s*\([^)]*$/.test(previous) ||
      /\b(?:public|private|protected|static|virtual|override|final|void|int|char|float|double|bool|boolean|String|long|short|byte|auto)\s+[A-Za-z_]\w*\s*\([^)]*$/.test(
        previous,
      ) ||
      /\b[A-Z][A-Za-z0-9_]*\s*\([^)]*$/.test(previous));
  if (
    isArrowParameter ||
    isPythonLambdaParameter ||
    (declaredFunctionHeader && hasTypedParameterPrefix)
  ) {
    return {
      category:
        language === "Java" && /^->/.test(after)
          ? "Lambda parameter"
          : "Function parameter",
      definition: `${token} is a parameter name: a named input that a function, method, or callback receives when it is called. Parameters appear in the function's declaration; the values supplied at the call site are arguments.`,
      purpose: `The function body uses ${token} to work with the value supplied by the caller or callback mechanism.`,
    };
  }

  if (/\breturn\s*$/.test(previous)) {
    return {
      category: "Returned variable or field reference",
      definition: `${token} is the value being returned by the current method or function. It is an existing variable or field reference, not a new declaration at this position.`,
      purpose: `The return statement sends the current value of ${token} back to the code that called this method or function.`,
    };
  }
  if (previous.endsWith(".")) {
    return {
      category: after.startsWith("(")
        ? "Method name"
        : "Property or field name",
      definition: after.startsWith("(")
        ? `${token} is a method name accessed through the object before the dot. A method is a callable operation associated with that object or type.`
        : `${token} is a property or field accessed through the object before the dot. It represents data associated with that object.`,
      purpose: after.startsWith("(")
        ? `The code calls ${token} on the preceding object; any arguments appear inside its parentheses.`
        : `The code reads or updates the ${token} member of the object before the dot.`,
    };
  }
  if (previous.endsWith("::")) {
    return {
      category: "Namespace or class member",
      definition: `${token} is a name selected from the namespace or type immediately before the scope-resolution operator ::. In C++, this commonly identifies a standard-library type, function, or object.`,
      purpose: `The code accesses ${token} as a member of the namespace or class named before ::.`,
    };
  }
  if (/\btemplate\s*<\s*(?:typename|class)\s*$/.test(previous)) {
    return {
      category: "Template type parameter",
      definition: `${token} is a template type parameter: a placeholder for a type supplied when the C++ template is instantiated.`,
      purpose: `The template can use ${token} as a type name in its parameter list and body.`,
    };
  }
  if (
    /\b(?:enum|enum class)\s+[A-Za-z_]\w*\s*\{[^}]*$/i.test(before) &&
    /^[A-Z_][A-Z0-9_]*$/.test(token)
  ) {
    return {
      category: "Enumeration constant",
      definition: `${token} is a named enumerator inside an enum declaration. Enumerators give readable names to a fixed set of possible states or choices.`,
      purpose: `The program can use ${token} instead of an unexplained numeric value when referring to this enum state.`,
    };
  }
  if (/\b(?:struct|class)\s+[A-Za-z_]\w*\s*\{[^}]*$/i.test(before)) {
    const typeBefore =
      /(?:\b(?:int|char|float|double|long|short|bool|boolean|String|std::string|[A-Z]\w*)\s+[*&]?\s*)$/.test(
        previous,
      );
    if (typeBefore || /\b(?:public|private|protected)\s*:\s*$/.test(previous)) {
      return {
        category: "Structure or class member",
        definition: `${token} is a member declared inside the current structure or class. A member is a named field, property, or method that belongs to that type.`,
        purpose: `Code can access this member through an object of the declared type, subject to the language's access rules.`,
      };
    }
  }
  if (/\b(?:if|while|switch)\s*\([^)]*$/.test(previous)) {
    return {
      category: "Variable used in a condition",
      definition: `${token} is a named value used by a conditional or loop test. The surrounding expression reads its current value and compares or evaluates it to decide what the program should do.`,
      purpose: `Here the program checks ${token} as part of deciding which branch or loop action should run.`,
    };
  }
  if (
    language === "Python" &&
    /^\s*for\s*$/.test(previous) &&
    /\bin\b/.test(after)
  ) {
    return {
      category: "Python iteration variable",
      definition: `${token} is the loop variable introduced by a for statement. Python assigns it the current item from the iterable on each repetition.`,
      purpose: `The loop body uses ${token} to process the current item.`,
    };
  }
  if (
    language === "JavaScript" &&
    /\b(?:const|let|var)\s+\{[^}]*$/.test(before) &&
    /\}\s*=/.test(after)
  ) {
    return {
      category: "Destructured property binding",
      definition: `${token} is a property name extracted from an object by JavaScript destructuring.`,
      purpose: `This binding receives the matching property value from the object on the right side of the assignment.`,
    };
  }
  if (after.startsWith("(") && !/\b(?:new|return)\s*$/.test(previous)) {
    return {
      category: "Function or method call",
      definition: `${token} is being used as a callable name. A function or method performs a defined operation when the program reaches the call.`,
      purpose: `The parentheses after ${token} contain the values or arguments passed to that operation.`,
    };
  }

  const declarationPatterns = {
    C: new RegExp(
      `\\b(?:int|char|float|double|short|long|unsigned|signed|_Bool|size_t|FILE)\\s+[*&]?\\s*${escaped}\\b`,
    ),
    "C++": new RegExp(
      `\\b(?:int|char|float|double|short|long|unsigned|signed|bool|auto|std::string|[A-Z][A-Za-z0-9_]*)\\s+[*&]?\\s*${escaped}\\b`,
    ),
    Java: new RegExp(
      `\\b(?:int|char|float|double|long|short|byte|boolean|String|[A-Z][A-Za-z0-9_]*)\\s+${escaped}\\b`,
    ),
    JavaScript: new RegExp(`\\b(?:let|const|var)\\s+${escaped}\\b`),
    Python: new RegExp(`(?:^|[;\\n])\\s*${escaped}\\s*=`),
    PHP: new RegExp(`\\$${escaped}\\s*=`),
  };
  if (declarationPatterns[language]?.test(before)) {
    return {
      category: "Variable reference",
      definition: `${token} is a reference to a variable declared earlier in this example. It is the same named value, not a new declaration at this position.`,
      purpose: `This expression reads or uses the value currently stored in ${token}.`,
    };
  }
  if (/\b[A-Za-z_]\w*\s*\([^)]*$/.test(previous)) {
    return {
      category: "Function argument",
      definition: `${token} is used as an argument in a function or method call. An argument is the actual value supplied to a parameter when the operation is called.`,
      purpose: `The called operation receives or reads ${token} as one of its inputs.`,
    };
  }
  if (
    /\b(?:let|const|var|int|char|float|double|bool|boolean|String|long|short|byte|auto|val|global|static)\s*$/.test(
      previous,
    ) ||
    (language === "Python" && /(?:^|[;\n])\s*\w+\s*=\s*$/.test(previous))
  ) {
    return {
      category: "Variable identifier",
      definition: `${token} is a variable identifier: the name used to refer to a stored value. The declaration or assignment before it introduces the binding, and later code can read or update that value where the language allows.`,
      purpose: `Here ${token} is the name being introduced for the value assigned or stored by the surrounding statement.`,
    };
  }
  if (/\bnew\s*$/.test(previous)) {
    return {
      category: "Class or constructor name",
      definition: `${token} identifies the class or type used to create a new object. A constructor initializes that object's starting state.`,
      purpose: `The new expression requests an instance of ${token} using the arguments in parentheses, if any.`,
    };
  }
  if (
    /^[A-Z][A-Za-z0-9_]*$/.test(token) &&
    /^[A-Za-z_][A-Za-z0-9_]*\s*=/.test(after)
  ) {
    return {
      category: "User-defined type name",
      definition: `${token} is a user-defined class or type name used in a declaration. It identifies the kind of object that the following variable can refer to.`,
      purpose: `Here ${token} is the declared type of the variable that follows.`,
    };
  }
  if (
    /^[A-Z][A-Za-z0-9_]*$/.test(token) &&
    (after.startsWith(" ") || after.startsWith("["))
  ) {
    return {
      category: "User-defined type name",
      definition: `${token} is a capitalized custom type name in this declaration or expression. A type tells the language and reader what kind of value or object is being used.`,
      purpose: `Here ${token} identifies the custom type associated with the value or object that follows.`,
    };
  }
  if (/^(?:\+\+|--|\+=|-=)/.test(after) && /[{};\n]\s*$/.test(previous)) {
    return {
      category: "Variable being updated",
      definition: `${token} is an existing variable whose stored value is being changed by the increment, decrement, or compound-assignment operation that follows. The short example does not show where it was originally declared.`,
      purpose: `The operation changes the current value of ${token} rather than introducing a new variable.`,
    };
  }
  if (/=/.test(after) && /[{};\n]\s*$/.test(previous)) {
    return {
      category: "Variable assignment target",
      definition: `${token} is the name of an existing variable being assigned a value in this statement. This snippet does not show its original declaration, so this occurrence should be read as an assignment to that variable rather than a new declaration.`,
      purpose: `The expression on the right is evaluated and its result is stored in ${token}.`,
    };
  }
  if (identifierPattern.test(before)) {
    return {
      category: "Variable or name reference",
      definition: `${token} is a later reference to a name that already appeared earlier in this code. It uses the existing variable, object, function, or type name rather than declaring a new one here.`,
      purpose: `This occurrence refers back to the earlier ${token} name so the code can read its value or use the item it identifies.`,
    };
  }
  return {
    category: "Named identifier",
    definition: `${token} is an identifier: a programmer-chosen name for a variable, function, class, parameter, property, module, or another program element. Its exact role is determined by where it is declared and how the language uses it.`,
    purpose: `In this position, ${token} names part of the current expression. Its surrounding declaration and member-access syntax establish its precise role.`,
  };
};

// Builds a beginner-friendly explanation for one selected code token.
const explainCodeToken = (token, language, code, index) => {
  const lower = token.toLowerCase();
  const before = code.slice(0, index);
  const after = code.slice(index + token.length).trimStart();

  const linePrefix = before.slice(
    Math.max(before.lastIndexOf("\n"), before.lastIndexOf("\r")) + 1,
  );
  if ((language === "Python" || language === "PHP") && token === "#") {
    return {
      title: token,
      category: "Comment marker",
      definition:
        "The hash begins a line comment in Python and PHP. Text after it on the same line is a note for developers, not an instruction executed by the language.",
      purpose:
        "Everything after this marker up to the line ending is treated as comment text in this context.",
    };
  }
  if (
    ((language === "Python" || language === "PHP") &&
      linePrefix.includes("#")) ||
    (language === "SQL" && linePrefix.includes("--"))
  ) {
    return {
      title: token,
      category: "Comment text",
      definition: `${token} is part of a line comment. It documents the source code and is ignored as an executable instruction.`,
      purpose:
        "This word is included to help a person understand the code around the comment marker on this line.",
    };
  }
  if (language === "SQL" && token === "--") {
    return {
      title: token,
      category: "SQL line-comment marker",
      definition:
        "Two hyphens begin a single-line comment in SQL. The SQL engine ignores the comment text through the end of the line.",
      purpose:
        "It lets the author leave notes or temporarily document a query without changing the query result.",
    };
  }
  if (
    token.startsWith("/*") ||
    token.startsWith("//") ||
    token.startsWith("<!--")
  ) {
    return {
      title: "Comment",
      category: "Code comment",
      definition: `${token} is a comment. A comment is explanatory text for people reading the source code; the language does not execute it as an ordinary instruction.`,
      purpose:
        "Comments can explain a decision, describe a section, or temporarily document code. The comment markers determine where the note begins and ends.",
    };
  }
  if (token === "<?php" || token === "<?=" || token === "?>") {
    return {
      title: token,
      category: "PHP opening or closing tag",
      definition: `${token} is a PHP delimiter that marks where PHP code begins, ends, or outputs a value.`,
      purpose:
        "The delimiter tells the server which part of the file should be interpreted as PHP rather than ordinary page text.",
    };
  }
  if ((language === "C" || language === "C++") && token === "#") {
    return {
      title: token,
      category: "Preprocessor marker",
      definition:
        "The hash begins a C/C++ preprocessor directive. Directives are handled before the normal compilation of the program's statements.",
      purpose:
        "Here it introduces a directive such as #include, which makes declarations from a header available to the source file.",
    };
  }
  if (
    (language === "C" || language === "C++") &&
    /^\s*#\s*$/.test(before.slice(before.lastIndexOf("\n") + 1)) &&
    token === "include"
  ) {
    return {
      title: token,
      category: "Preprocessor include directive",
      definition:
        "include is the directive name used after # to request a header file. The header can provide function declarations, types, and macros needed by the source file.",
      purpose:
        "The header name that follows in angle brackets or quotes identifies which declarations the preprocessor should include.",
    };
  }
  if (language === "HTML") {
    const htmlRole = getHtmlTokenRole(token, code, index);
    if (htmlRole) return { title: token, ...htmlRole };
  }
  if (
    language === "CSS" &&
    token === "=" &&
    code.slice(0, index).lastIndexOf("[") >
      code.slice(0, index).lastIndexOf("]")
  ) {
    return {
      title: token,
      category: "CSS attribute-selector operator",
      definition:
        "The equals sign in an attribute selector checks for an exact attribute-value match. It does not assign a value to an element.",
      purpose:
        "The selector matches elements whose named HTML attribute equals the value written after this operator.",
    };
  }
  if (language === "CSS") {
    const cssRole = getCssTokenRole(token, code, index);
    if (cssRole) return { title: token, ...cssRole };
  }
  if (
    language === "SQL" &&
    /^(INTEGER|INT|BIGINT|SMALLINT|TEXT|VARCHAR|CHAR|BOOLEAN|DATE|DATETIME|REAL|NUMERIC|DECIMAL|BLOB)$/i.test(
      token,
    )
  ) {
    return {
      title: token,
      category: "SQL data type",
      definition: `${token.toUpperCase()} is a database column type. It defines the kind of value the column is intended to store, such as whole numbers, text, dates, or decimal numbers.`,
      purpose: `Here it specifies the kind of value allowed in the column declared immediately before it.`,
    };
  }
  if (language === "SQL" && listWords("SQL").includes(lower)) {
    return {
      title: token,
      category: "SQL keyword",
      definition: `${token.toUpperCase()} is a reserved SQL keyword. It has a defined role in the query language and controls a part of the database statement rather than naming a table or column in this position.`,
      purpose: getKeywordPurpose(token, language, after),
    };
  }
  if (language === "SQL") {
    const sqlRole = getSqlTokenRole(token, code, index);
    if (sqlRole) return { title: token, ...sqlRole };
  }
  if (/^\$[A-Za-z_]/.test(token)) {
    const variableName = token.slice(1);
    return {
      title: token,
      category: "PHP variable",
      definition: `${token} is a PHP variable. The dollar sign is part of PHP's variable syntax, and the name after it identifies the value stored in the variable.`,
      purpose: `Here, $${variableName} refers to a value that can be read or changed according to the surrounding statement.`,
    };
  }
  if (/^&(?:#\d+|#x[\da-f]+|[a-z][\w]+);$/i.test(token)) {
    return {
      title: token,
      category: "HTML character entity",
      definition: `${token} is a character reference. HTML entities let a document display reserved characters or symbols without confusing them with markup.`,
      purpose:
        "The browser converts the character reference into its corresponding displayed character.",
    };
  }
  if (isQuotedToken(token)) {
    const isHtmlAttributeValue =
      language === "HTML" && /\w+\s*=\s*$/.test(before);
    return {
      title: token,
      category: isHtmlAttributeValue
        ? "HTML attribute value"
        : "String literal",
      definition: isHtmlAttributeValue
        ? `This quoted text is the value assigned to the HTML attribute immediately before it. The value supplies that element's setting or destination.`
        : `${token} is a string literal: text written directly in the source code. The quote marks define the beginning and end of the text value; the quotes themselves are not part of the value.`,
      purpose: isHtmlAttributeValue
        ? "The browser uses this text as the attribute's value when interpreting the element."
        : "The program can store, display, compare, or process this text as a string value. Template literals may also allow interpolation in supported languages.",
    };
  }
  if (
    language === "SQL" &&
    token === "*" &&
    (/\bSELECT\s*$/i.test(before) || /\(\s*$/i.test(before))
  ) {
    return {
      title: token,
      category: "SQL wildcard",
      definition:
        "In this SQL position, the asterisk means all columns or all rows for COUNT(*), depending on the expression. It is not multiplication here.",
      purpose:
        "It asks the query to include every column after SELECT, or lets COUNT(*) count rows regardless of whether individual columns contain NULL.",
    };
  }
  if (/^\d/.test(token)) {
    const decimal = token.includes(".");
    return {
      title: token,
      category: decimal
        ? "Numeric literal (decimal)"
        : "Numeric literal (whole number)",
      definition: `${token} is a numeric literal because the value is written directly in the code rather than read from a variable.`,
      purpose: decimal
        ? "This literal supplies a number with a fractional part to the assignment or calculation around it."
        : "This literal supplies a whole-number value to the assignment, comparison, index, or calculation around it.",
    };
  }
  if (/^@[A-Za-z_-]/.test(token)) {
    const cssAtRule = language === "CSS";
    return {
      title: token,
      category: cssAtRule ? "CSS at-rule" : "Decorator or attribute marker",
      definition: cssAtRule
        ? `${token} begins a CSS at-rule, which adds an instruction to the stylesheet, such as a responsive condition or grouping rule.`
        : `${token} is a language-specific annotation marker. In Python it introduces a decorator; in PHP it can introduce an attribute.`,
      purpose:
        "The marker changes how the following rule or declaration is interpreted by the language or stylesheet processor.",
    };
  }
  if (/^[A-Za-z_][A-Za-z0-9_]*$/.test(token)) {
    const keywords = listWords(language);
    const types = listTypes(language);
    if (language === "C++" && lower === "std") {
      return {
        title: token,
        category: "Standard library namespace",
        definition:
          "std is the namespace that contains names provided by the C++ standard library, including string, vector, cout, and many algorithms.",
        purpose:
          "The scope-resolution operator after std selects a specific library name, such as std::string or std::cout.",
      };
    }
    if (["true", "false", "null", "none", "undefined"].includes(lower)) {
      return {
        title: token,
        category: "Boolean or null-like literal",
        definition: `${token} is a built-in literal or special value in ${language}. It represents a logical state or the absence of an ordinary value, rather than a variable name.`,
        purpose: `The surrounding expression uses ${token} as a value directly. Its exact meaning and capitalization are language-specific.`,
      };
    }
    if (language === "Java" && lower === "system") {
      return {
        title: token,
        category: "Built-in Java class",
        definition:
          "System is a Java class in the java.lang package. Its static members provide access to standard input, output, error streams, and other system facilities.",
        purpose:
          "In System.out.println, System is the class, out is its standard-output field, and println is a method called on that output stream.",
      };
    }
    if ((language === "C" || language === "C++") && lower === "const") {
      return {
        title: token,
        category: "Type qualifier",
        definition:
          "In C and C++, const qualifies an object or pointed-to type so the program cannot modify that object through the qualified name or pointer. Its exact effect depends on where const appears in the declaration.",
        purpose:
          "In this declaration, const int *ptr means ptr points to an integer that must not be modified through ptr; ptr itself can still be made to point somewhere else unless the pointer is also declared const.",
      };
    }
    if (types.includes(token)) {
      const languageType = LANGUAGE_TYPES[language]?.[lower];
      return {
        title: token,
        category: "Data type or built-in type",
        definition:
          languageType ||
          `${token} is a built-in type or type-related name in ${language}. A type describes what kind of value an expression can represent and which operations are valid for it.`,
        purpose: `In this example, ${token} identifies or refers to the kind of value used by the surrounding declaration or expression.`,
      };
    }
    if (keywords.includes(lower)) {
      return {
        title: token,
        category: "Language keyword",
        definition: `${token} is a reserved keyword in ${language}. The language specification gives it a defined grammatical role, so it is not being used as an ordinary programmer-chosen variable name here.`,
        purpose: getKeywordPurpose(token, language, after),
      };
    }
    const identifier = inferIdentifierRole(token, language, code, index);
    return { title: token, ...identifier };
  }
  if ((language === "C" || language === "C++") && token === "*") {
    const declarationPrefix = before.match(
      /(?:\b(?:int|char|float|double|void|bool|long|short|unsigned|signed|const|auto|[A-Za-z_]\w*)\s+)+$/,
    );
    const declarationSuffix = after.match(/^[A-Za-z_]\w*/);
    if (declarationPrefix && declarationSuffix) {
      return {
        title: token,
        category: "Pointer declarator",
        definition:
          "In this declaration, the asterisk marks the declared variable as a pointer. A pointer stores a memory address rather than the ordinary value itself.",
        purpose:
          "The type before the asterisk describes the kind of object the pointer can point to; the name after it is the pointer variable.",
      };
    }
  }
  if (
    language === "C++" &&
    token === "&" &&
    /\b(?:int|char|float|double|bool|[A-Za-z_]\w*)\s*$/.test(before) &&
    /^[A-Za-z_]\w*/.test(after)
  ) {
    return {
      title: token,
      category: "Reference declarator",
      definition:
        "In this declaration, the ampersand makes the variable a C++ reference. A reference is another name for an existing object, not a separate pointer variable.",
      purpose:
        "The type and ampersand appear before the parameter or variable name to show that it refers to an existing value.",
    };
  }
  if (
    (language === "C++" || language === "C") &&
    (token === "<<" || token === ">>")
  ) {
    const streamContext =
      /\b(?:cout|cin|cerr|clog)\s*$/.test(before) ||
      /\b(?:cout|cin|cerr|clog)\b/.test(before);
    return {
      title: token,
      category:
        language === "C++" && streamContext
          ? token === "<<"
            ? "Stream insertion operator"
            : "Stream extraction operator"
          : token === "<<"
            ? "Left-shift operator"
            : "Right-shift operator",
      definition:
        language === "C++" && streamContext
          ? token === "<<"
            ? "In a C++ iostream expression, << sends the value on its right into the output stream on its left."
            : "In a C++ iostream expression, >> extracts formatted input from the stream on its left and stores it in the target on its right."
          : token === "<<"
            ? "The left-shift operator moves the bits of its left operand to the left by the number of positions given on the right."
            : "The right-shift operator moves the bits of its left operand to the right by the number of positions given on the right.",
      purpose:
        language === "C++" && streamContext
          ? token === "<<"
            ? "Here the value is sent to std::cout so it appears in the console."
            : "Here std::cin reads the next input value and stores it in the variable that follows."
          : "Here it shifts the bit pattern of the left operand by the number of places specified by the right operand.",
    };
  }
  if (
    language === "C++" &&
    token === "~" &&
    /^\s*[A-Za-z_]\w*\s*\(/.test(after)
  ) {
    return {
      title: token,
      category: "Destructor marker",
      definition:
        "The tilde before a class name identifies a destructor. A destructor is a special member function that runs when an object's lifetime ends, commonly to release resources owned by that object.",
      purpose:
        "Here it marks the destructor name for the class whose object is being cleaned up.",
    };
  }
  if (WORD_OPERATORS[token]) {
    const [category, definition] = WORD_OPERATORS[token];
    return {
      title: token,
      category,
      definition,
      purpose: getOperatorPurpose(token, language, code, index),
    };
  }
  if (PUNCTUATION[token]) {
    const [category, definition] = PUNCTUATION[token];
    return {
      title: token,
      category,
      definition,
      purpose: getPunctuationPurpose(token, language, code, index),
    };
  }
  if (token === "<?php" || token === "<?=" || token === "?>") {
    return {
      title: token,
      category: "PHP opening tag",
      definition: `${token} starts a PHP code section. <?= is the short echo form that outputs an expression.`,
      purpose:
        "It tells the server that PHP should interpret the content that follows until the closing delimiter or end of file.",
    };
  }
  return {
    title: token,
    category: "Syntax symbol",
    definition: `${token} is a syntax marker in this ${language} example. Its role is determined by the language grammar and the expression around it.`,
    purpose:
      "It helps separate, group, or mark part of the code. Select nearby tokens to see how the surrounding expression is built.",
  };
};

// Explains what a recognized keyword does in its language.
const getKeywordPurpose = (token, language, after) => {
  const purposes = {
    if: "Begins a conditional branch. The condition in parentheses or after the keyword is evaluated before the associated block runs.",
    else: "Begins the alternative branch that runs when the preceding if condition is not satisfied.",
    for: "Begins a loop that repeats its body according to an initialization, condition, range, or iteration rule.",
    while:
      "Begins a loop that checks a condition before each repetition. The body continues while the condition remains true.",
    return:
      "Ends the current function or method and, when followed by an expression, sends that value back to the caller.",
    function:
      "Introduces a function declaration in JavaScript or PHP. The name, parameters, and body define the reusable operation.",
    def: "Introduces a function definition in Python. The indented block that follows becomes the function's body.",
    class:
      "Begins a class declaration. The class body defines the data and behavior that its instances or subclasses can use.",
    const:
      "Declares a binding that cannot be reassigned. In JavaScript, an object stored in a const binding may still have its properties changed.",
    let: "Declares a block-scoped JavaScript variable that can be reassigned later.",
    var: "Declares a function-scoped or global-scoped JavaScript variable, depending on where it appears. Modern code often prefers let or const.",
    import:
      "Brings a name or module into the current source file so its exported functionality can be used here.",
    from: "Identifies the module or source used by an import statement, or the table source in SQL depending on the language.",
    new: "Creates an object or instance using a constructor in languages that use the new operator.",
    try: "Begins a block whose exceptions can be handled by a matching catch or except clause.",
    catch:
      "Begins the block that handles an exception raised by the associated try block.",
    except:
      "Begins a Python exception-handling block for the exception types named after it.",
    finally:
      "Begins cleanup code that is designed to run after try/catch or try/except handling, whether an exception occurred or not.",
    echo: "Outputs one or more expressions in PHP. The value is sent to the page or output stream.",
    print:
      "Displays output in the current language. In Python it is a built-in function; in PHP it is a language construct.",
    select:
      "Starts an SQL query that specifies the columns or expressions to return in the result set.",
    where:
      "Adds a condition that filters which rows are included or affected by the SQL statement.",
    from: "Identifies the table or query source from which an SQL statement reads rows.",
    insert: "Begins an SQL command that adds new rows to a table.",
    update: "Begins an SQL command that changes existing rows in a table.",
    delete:
      "Begins an SQL command that removes rows from a table when they match the statement's conditions.",
  };
  return (
    purposes[token.toLowerCase()] ||
    `${token} controls a specific part of ${language} syntax. ${after.startsWith("(") ? "The following parentheses contain the associated arguments or condition." : "Its position determines which part of the statement it controls."}`
  );
};

// Explains the operation performed by a selected operator.
const getOperatorPurpose = (token, language, code, index) => {
  if (token === "=")
    return "Here it assigns the expression on the right to the variable, property, or target on the left; it is not a comparison in this context.";
  if (
    token === "==" ||
    token === "===" ||
    token === "!=" ||
    token === "!==" ||
    token === ">" ||
    token === "<" ||
    token === ">=" ||
    token === "<="
  )
    return "Here it compares the values or expressions on its left and right and produces a true/false result that the surrounding condition or expression can use.";
  if (token === "=>")
    return language === "JavaScript" || language === "PHP"
      ? "Here it introduces the body of an arrow function. The expression or block after the arrow is the function's implementation."
      : "Here it connects the left and right sides according to this language's arrow or mapping syntax.";
  if (token === "->")
    return language === "PHP"
      ? "Here it accesses a property or calls a method on the object to the left of the arrow."
      : "Here it accesses a member through the pointer to the left of the arrow.";
  if (token === "&&" || token === "||")
    return "Here it combines the conditions on either side into one logical expression.";
  if (token === "++" || token === "--")
    return "Here it changes the nearby variable by exactly one.";
  if (token === "&" && language === "C")
    return "Here it is used with a variable to obtain that variable's memory address, commonly when passing an output location to scanf.";
  if (token === "&" && language === "C++")
    return "Here it can represent an address-of operation or a reference-related declaration; inspect the adjacent variable and type to tell which meaning applies.";
  return `In this ${language} snippet, ${token} connects or transforms the expression immediately before and after it.`;
};

// Explains the job of a selected punctuation mark.
const getPunctuationPurpose = (token, language, code, index) => {
  if (token === ";")
    return language === "SQL"
      ? "Here it marks the end of the SQL statement."
      : language === "Python"
        ? "Python does not require this terminator for ordinary statements; here it is accepted as an optional separator."
        : "Here it marks the end of the statement so the parser can separate it from the next instruction.";
  if (token === ".")
    return language === "CSS"
      ? "Here the dot begins a class selector, which matches elements whose class attribute contains the following name."
      : "Here the dot accesses a property or method belonging to the object or namespace immediately before it.";
  if (token === ":" && language === "Python")
    return "Here the colon marks the start of an indented suite, such as the body of a function, loop, or condition.";
  if (token === ":" && language === "CSS")
    return "Here the colon separates the CSS property name from the value assigned to that property.";
  if (token === "#" && language === "CSS")
    return "Here the hash begins an ID selector, which matches the element whose id attribute has the specified value.";
  if (token === "(" || token === ")")
    return "Here the parentheses enclose the function arguments, a condition, or a grouped expression.";
  if (token === "{" || token === "}")
    return "Here the brace marks the beginning or end of a code block, object, or declaration group.";
  return `Here this punctuation separates or groups ${language} syntax around the current expression.`;
};

// Convert code into buttons while keeping whitespace and original text intact.
const makeCodeTokensClickable = (codeElement, languageOverride = "") => {
  if (!codeElement || codeElement.dataset.tokensReady === "true") return;
  const code = codeElement.textContent;
  const topicCard = codeElement.closest(".topic-card, .topic-expanded");
  const language =
    languageOverride ||
    codeElement.dataset.language ||
    topicCard?.dataset.language ||
    "JavaScript";
  const topic =
    codeElement.dataset.topic ||
    topicCard?.dataset.topic ||
    topicCard?.querySelector("h3")?.textContent ||
    "Code example";
  let html = "";
  let lastIndex = 0;

  const tokenPattern =
    language === "CSS"
      ? new RegExp(
          TOKEN_PATTERN.source.replace(
            "[A-Za-z_][A-Za-z0-9_]*",
            "(?:--)?[A-Za-z_][A-Za-z0-9_-]*",
          ),
          TOKEN_PATTERN.flags,
        )
      : TOKEN_PATTERN;
  for (const match of code.matchAll(tokenPattern)) {
    const token = match[0];
    const index = match.index;
    html += escapeHTML(code.slice(lastIndex, index));
    const info = explainCodeToken(token, language, code, index);
    const attributes = [
      `data-explain-title="${escapeHTML(info.title)} · ${escapeHTML(info.category)}"`,
      `data-explain="${escapeHTML(info.definition)}"`,
      `data-explain-kind="${escapeHTML(info.category)}"`,
      `data-explain-purpose="${escapeHTML(info.purpose)}"`,
      `data-language="${escapeHTML(language)}"`,
      `data-topic="${escapeHTML(topic)}"`,
    ].join(" ");
    html += `<button type="button" class="syntax-token code-token" ${attributes} aria-label="Explain ${escapeHTML(token)}">${escapeHTML(token)}</button>`;
    lastIndex = index + token.length;
  }
  html += escapeHTML(code.slice(lastIndex));
  codeElement.innerHTML = html;
  codeElement.dataset.tokensReady = "true";
  codeElement.dataset.language = language;
  codeElement.dataset.topic = topic;
};

// Keeps the explanation pages so the Back button can return to the previous one.
let syntaxExplanationStack = [];
// Remembers which code token was selected before the popup opened.
let syntaxDialogReturnFocus = null;

// Reads the explanation details stored on a Library token button.
const buildSyntaxInfoFromButton = (button) => {
  const codeElement =
    button.closest("pre")?.querySelector("code") ||
    button.closest(".topic-card, .topic-expanded")?.querySelector("pre code");
  const language =
    button.dataset.language ||
    button.closest(".topic-card, .topic-expanded")?.dataset.language ||
    "JavaScript";
  const topic =
    button.dataset.topic ||
    button.closest(".topic-card, .topic-expanded")?.dataset.topic ||
    "Library concept";
  return {
    title: button.dataset.explainTitle || button.textContent.trim(),
    category: button.dataset.explainKind || "Library concept",
    definition:
      button.dataset.explain ||
      "This concept is part of the selected programming topic.",
    purpose:
      button.dataset.explainPurpose ||
      `This concept is used in the ${topic} example.`,
    language,
    topic,
    example: codeElement?.textContent || "",
  };
};

// Opens an explanation and optionally adds it to the Back history.
const openSyntaxExplanation = (info, push = true) => {
  const dialog = document.getElementById("syntaxDialog");
  if (!dialog) return;
  if (push) {
    syntaxExplanationStack.push(info);
  } else if (syntaxExplanationStack.length) {
    syntaxExplanationStack[syntaxExplanationStack.length - 1] = info;
  } else {
    syntaxExplanationStack = [info];
  }
  renderSyntaxExplanation();
  if (!dialog.open) {
    syntaxDialogReturnFocus = document.activeElement;
    dialog.showModal();
  }
};

// Displays the current explanation, examples, and clickable code tokens.
const renderSyntaxExplanation = () => {
  const dialog = document.getElementById("syntaxDialog");
  const content = document.getElementById("syntaxDialogContent");
  const current = syntaxExplanationStack[syntaxExplanationStack.length - 1];
  if (!current || !content) return;

  const breadcrumb = syntaxExplanationStack
    .map(
      (item, index) =>
        `<span class="syntax-crumb ${index === syntaxExplanationStack.length - 1 ? "is-current" : ""}">${escapeHTML(item.title.split(" · ")[0])}</span>`,
    )
    .join('<span class="syntax-crumb-separator" aria-hidden="true">›</span>');
  const exampleMarkup = current.example
    ? `<section class="syntax-detail-section"><h3>See it in code</h3><pre class="code-block explanation-code"><code data-language="${escapeHTML(current.language)}" data-topic="${escapeHTML(current.topic)}">${escapeHTML(current.example)}</code></pre><p class="syntax-hint">You can click another part of this example to explore its own explanation.</p></section>`
    : "";

  content.innerHTML = `
    <div class="syntax-dialog-toolbar">
      <button class="syntax-back-btn" id="syntaxBackBtn" type="button" ${syntaxExplanationStack.length < 2 ? "disabled" : ""}>
        <span aria-hidden="true">←</span> Back
      </button>
      <div class="syntax-breadcrumb" aria-label="Explanation path">${breadcrumb}</div>
      <button class="dialog-close" id="closeSyntaxDialog" type="button" aria-label="Close explanation">×</button>
    </div>
    <div class="syntax-detail-heading">
      <span class="syntax-kind">${escapeHTML(current.category)}</span>
      <h2 id="syntaxTitle">${escapeHTML(current.title)}</h2>
      <p class="syntax-context">${escapeHTML(current.language)} · ${escapeHTML(current.topic)}</p>
    </div>
    <section class="syntax-detail-section">
      <h3>What is it?</h3>
      <p id="syntaxExplanation">${escapeHTML(current.definition)}</p>
    </section>
    <section class="syntax-detail-section">
      <h3>What does it do here?</h3>
      <p>${escapeHTML(current.purpose)}</p>
    </section>
    ${exampleMarkup}
  `;

  if (current.example) {
    const exampleCode = content.querySelector(".explanation-code code");
    makeCodeTokensClickable(exampleCode, current.language);
  }
  dialog.setAttribute("aria-label", `Explanation: ${current.title}`);
};

// Connects the syntax popup, its Back button, and its close behavior.
const initSyntaxPopup = () => {
  const dialog = document.getElementById("syntaxDialog");
  const content = document.getElementById("syntaxDialogContent");
  if (!dialog || !content) return;

  document.addEventListener("click", (event) => {
    const token = event.target.closest(".syntax-token");
    if (!token) return;
    event.preventDefault();
    event.stopPropagation();
    const info = buildSyntaxInfoFromButton(token);
    openSyntaxExplanation(info, true);
  });

  content.addEventListener("click", (event) => {
    if (event.target.closest("#syntaxBackBtn")) {
      if (syntaxExplanationStack.length > 1) {
        syntaxExplanationStack.pop();
        renderSyntaxExplanation();
      }
      return;
    }
    if (event.target.closest("#closeSyntaxDialog")) {
      dialog.close();
      return;
    }
  });

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => {
    syntaxExplanationStack = [];
    if (syntaxDialogReturnFocus?.isConnected) syntaxDialogReturnFocus.focus();
    syntaxDialogReturnFocus = null;
  });
};
