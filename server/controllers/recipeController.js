// server/controllers/recipeController.js
const OpenAI = require('openai');

// אתחול OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// בניית פרומפט מתוחכם
const buildPrompt = (request) => {
  const { ingredients, vegetarian, vegan, glutenFree, servings, maxCalories } = request;

  // בניית רשימת מגבלות
  const restrictions = [];
  const substitutionRules = [];

  if (vegan) {
    restrictions.push('טבעוני (ללא מוצרי חיות כלל)');
    substitutionRules.push('🔄 אסור: חלב, ביצים, חמאה, גבינה, דבש, בשר, דגים');
    substitutionRules.push('✅ תחליפים: חלב שקדים/סויה/שיבולת שועל, טופו, שמן קוקוס/זית, שמרי מזון, ביצת פשתן');
  } else if (vegetarian) {
    restrictions.push('צמחוני (ללא בשר ודגים)');
    substitutionRules.push('🔄 אסור: בשר בקר, עוף, דגים, פירות ים');
    substitutionRules.push('✅ תחליפים: טופו, קטניות, פטריות, ביצים, גבינות, טמפה, סייטן');
  }

  if (glutenFree) {
    restrictions.push('ללא גלוטן');
    substitutionRules.push('🔄 אסור: קמח חיטה, שעורה, שיפון, בולגור, כוסמת');
    substitutionRules.push('✅ תחליפים: קמח אורז, קמח תפוחי אדמה, קמח שקדים, קמח חומוס, קמח תירס, קינואה');
  }

  const restrictionsText = restrictions.length > 0
    ? `\n⚠️ מגבלות תזונתיות חובה:\n${restrictions.join('\n')}`
    : '';

  const substitutionsText = substitutionRules.length > 0
    ? `\n\n🔄 חוקי תחליפים - חובה לקרוא!\n${substitutionRules.join('\n')}\n\n⭐ אם מרכיב אסור - חובה להציע תחליף מתאים! אל תשמיט מרכיבים!`
    : '';

  const servingsText = servings && servings > 0
    ? `\n📊 מספר מנות: ${servings} - התאם את כל הכמויות בהתאם!`
    : '';

  const caloriesText = maxCalories && maxCalories > 0
    ? `\n🔥 מקסימום קלוריות למנה: ${maxCalories} - אל תעבור את הגבול!`
    : '';

  return `
אתה שף מומחה מקצועי שיוצר מתכונים מותאמים אישית.

🎯 המשימה שלך:
צור מתכון מושלם ומפורט מהמצרכים הבאים: ${ingredients.join(', ')}
${restrictionsText}
${substitutionsText}
${servingsText}
${caloriesText}

📋 כללים קריטיים:
1. ✅ **תחליפים, לא השמטה!** - אם מרכיב לא מתאים למגבלות, הצע תחליף איכותי
   דוגמה: במקום חלב רגיל → חלב שקדים / סויה
   דוגמה: במקום קמח חיטה → קמח אורז / שקדים
   דוגמה: במקום ביצים → ביצת פשתן (1 כף פשתן + 3 כפות מים)

2. 🎨 היצירתי! אם חסר מרכיב חשוב, הציע תחליף שישמר את המרקם והטעם

3. 📊 כמויות מדויקות - בגרמים, כפות, כוסות (לפי מספר המנות)

4. 🔥 חישוב קלוריות מדויק לכל מנה

5. 💡 בסעיף ההערות - הסבר על התחליפים שבחרת ולמה

החזר **רק JSON תקין** במבנה הבא:
{
  "title": "שם המנה המושלמת בעברית",
  "description": "תיאור מפתה של המנה (2-3 משפטים)",
  "ingredients": [
    "200 גרם חלב שקדים (תחליף לחלב רגיל)",
    "2 כפות קמח אורז (תחליף לקמח חיטה)",
    "1 ביצת פשתן (1 כף פשתן טחון + 3 כפות מים, תחליף לביצה)"
  ],
  "instructions": [
    "שלב 1 - הכנה: הכן את ביצת הפשתן על ידי ערבוב פשתן טחון עם מים והמתן 5 דקות",
    "שלב 2 - ערבוב: ערבב את המרכיבים היבשים...",
    "שלב 3 - אפייה: אפה ב-180 מעלות למשך 25 דקות"
  ],
  "nutrition": {
    "caloriesTotal": "1200",
    "caloriesPerServing": "300",
    "proteinPerServing": "12 גרם",
    "carbsPerServing": "35 גרם",
    "fatPerServing": "8 גרם"
  },
  "notes": [
    "💡 השתמשנו בחלב שקדים במקום חלב רגיל לשמירה על הדיאטה הטבעונית",
    "🔄 קמח אורז נבחר כתחליף לקמח חיטה - שומר על מרקם קליל",
    "⭐ ביצת פשתן מחליפה ביצה רגילה ומוסיפה אומגה 3",
    "🌿 ניתן להחליף חלב שקדים בחלב סויה או שיבולת שועל לפי העדפה אישית"
  ]
}

🚨 חשוב מאוד:
- אל תשמיט מרכיבים - הצע תחליפים!
- הסבר את התחליפים בסעיף ההערות
- ודא שהמתכון טעים ומוצלח עם התחליפים

⚠️ החזר **רק JSON נקי**, ללא \`\`\`json או כל טקסט אחר!
`;
};

// יצירת מתכון עם OpenAI
const generateRecipe = async (req, res) => {
  try {
    const { 
      ingredients, 
      vegetarian = false, 
      vegan = false, 
      glutenFree = false,
      servings = 4,
      maxCalories = 500
    } = req.body;

    // בדיקת קלט
    if (!ingredients || ingredients.length === 0) {
      return res.status(400).json({ message: 'חייב לספק לפחות מצרך אחד' });
    }

    // בדיקת API Key
    if (!process.env.OPENAI_API_KEY) {
      console.error('❌ OPENAI_API_KEY לא מוגדר ב-.env');
      return res.status(500).json({ 
        message: 'OpenAI API לא מוגדר. אנא הגדר OPENAI_API_KEY בקובץ .env' 
      });
    }

    console.log('📥 POST /api/Recipe/generate');
    console.log('מצרכים:', ingredients);
    console.log('העדפות:', { vegetarian, vegan, glutenFree, servings, maxCalories });

    // בניית הפרומפט
    const prompt = buildPrompt({ ingredients, vegetarian, vegan, glutenFree, servings, maxCalories });
    
    console.log('📝 Prompt משופר נשלח ל-OpenAI');
    console.log('🤖 שולח בקשה ל-OpenAI...');

    // קריאה ל-OpenAI API
    const completion = await openai.chat.completions.create({
      model: "gpt-4", // או "gpt-3.5-turbo" לחיסכון
      messages: [
        {
          role: "system",
          content: "אתה שף מקצועי מומחה במתכונים בריאים ומזינים. אתה תמיד מחזיר JSON תקין בעברית עם תחליפים יצירתיים למגבלות תזונתיות."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 2500,
      response_format: { type: "json_object" } // ✅ מבקש JSON ישירות!
    });

    console.log('✅ תשובה התקבלה מ-OpenAI');

    // ניתוח התשובה
    let recipeData;
    try {
      const responseText = completion.choices[0].message.content;
      
      console.log(`📝 טקסט שהתקבל: ${responseText.substring(0, 200)}...`);

      // ניקוי טקסט אם יש markdown
      let cleanedText = responseText.trim();
      
      // הסרת ```json אם קיים
      if (cleanedText.startsWith('```json')) {
        cleanedText = cleanedText.substring(7);
      }
      if (cleanedText.startsWith('```')) {
        cleanedText = cleanedText.substring(3);
      }
      if (cleanedText.endsWith('```')) {
        cleanedText = cleanedText.substring(0, cleanedText.length - 3);
      }
      cleanedText = cleanedText.trim();

      // פרסור ה-JSON
      recipeData = JSON.parse(cleanedText);
      console.log('✅ המתכון פוענח בהצלחה');

    } catch (parseError) {
      console.error('❌ שגיאה בניתוח JSON:', parseError.message);
      
      // ברירת מחדל במקרה של שגיאה
      recipeData = {
        title: `מתכון עם ${ingredients.join(', ')}`,
        description: 'מתכון טעים ומזין שנוצר במיוחד עבורך',
        ingredients: ingredients.map((ing, i) => `${ing} - ${100 + i * 50} גרם`),
        instructions: [
          'שלב 1 - חממו מראש את התנור ל-180 מעלות',
          'שלב 2 - ערבבו את כל המצרכים היבשים בקערה',
          'שלב 3 - הוסיפו את המצרכים הרטובים והמשיכו לערבב',
          'שלב 4 - אפו למשך 25-30 דקות',
          'שלב 5 - הוציאו והניחו להתקרר'
        ],
        nutrition: {
          caloriesTotal: String(servings * maxCalories),
          caloriesPerServing: String(maxCalories),
          proteinPerServing: '25 גרם',
          carbsPerServing: '45 גרם',
          fatPerServing: '15 גרם'
        },
        notes: [
          'מתכון זה נוצר אוטומטית',
          vegan ? 'מתכון זה טבעוני' : '',
          vegetarian ? 'מתכון זה צמחוני' : '',
          glutenFree ? 'מתכון זה ללא גלוטן' : '',
          'ניתן להקפיא עד חודש'
        ].filter(Boolean)
      };
    }

    // וידוא שכל השדות קיימים
    recipeData.title = recipeData.title || `מתכון עם ${ingredients.join(', ')}`;
    recipeData.description = recipeData.description || '';
    recipeData.ingredients = recipeData.ingredients || [];
    recipeData.instructions = recipeData.instructions || [];
    recipeData.notes = recipeData.notes || [];
    recipeData.nutrition = recipeData.nutrition || {
      caloriesTotal: String(servings * maxCalories),
      caloriesPerServing: String(maxCalories),
      proteinPerServing: '25g',
      carbsPerServing: '45g',
      fatPerServing: '15g'
    };

    // אין תמונה כרגע (אפשר להוסיף DALL-E בעתיד)
    recipeData.imageBase64 = null;

    console.log('✅ מתכון נוצר בהצלחה:', recipeData.title);
    res.json(recipeData);

  } catch (error) {
    console.error('❌ שגיאה ביצירת מתכון:', error);

    // טיפול בשגיאות ספציפיות של OpenAI
    if (error.code === 'insufficient_quota') {
      return res.status(402).json({ 
        message: 'חריגה ממכסת ה-API של OpenAI. אנא בדוק את חשבונך ב-https://platform.openai.com/account/billing' 
      });
    }

    if (error.code === 'invalid_api_key') {
      return res.status(401).json({ 
        message: 'מפתח API של OpenAI לא תקין. אנא בדוק את OPENAI_API_KEY בקובץ .env' 
      });
    }

    if (error.code === 'rate_limit_exceeded') {
      return res.status(429).json({ 
        message: 'חריגה ממגבלת הקריאות ל-API. נסה שוב בעוד כמה שניות' 
      });
    }

    if (error.code === 'model_not_found') {
      return res.status(404).json({ 
        message: 'המודל המבוקש לא נמצא. ודא שיש לך גישה ל-GPT-4' 
      });
    }

    res.status(500).json({ 
      message: 'שגיאה ביצירת המתכון', 
      error: process.env.NODE_ENV === 'development' ? error.message : undefined 
    });
  }
};

module.exports = {
  generateRecipe
};