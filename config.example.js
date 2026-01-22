// Airtable Configuration
// Copy this file to config.js and fill in your actual API credentials
const AIRTABLE_CONFIG = {
  API_KEY: 'YOUR_AIRTABLE_API_KEY_HERE',
  BASE_ID: 'YOUR_AIRTABLE_BASE_ID_HERE',
  TABLE_NAME: 'Table 1'
};

async function submitToAirtable(name, email) {
  const url = `https://api.airtable.com/v0/${AIRTABLE_CONFIG.BASE_ID}/${encodeURIComponent(AIRTABLE_CONFIG.TABLE_NAME)}`;

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${AIRTABLE_CONFIG.API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        fields: {
          Name: name,
          Email: email
        }
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || 'Failed to submit to Airtable');
    }

    const data = await response.json();
    console.log('Airtable submission successful:', data);
    return { success: true, data };
  } catch (error) {
    console.error('Airtable submission error:', error);
    return { success: false, error: error.message };
  }
}
