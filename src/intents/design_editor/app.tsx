
import { useState } from "react";
import { Button, Rows, Text, TextInput } from "@canva/app-ui-kit";

import { FormattedMessage} from "react-intl";
import * as styles from "styles/components.css";
import { upload } from "@canva/asset";
import { addNativeElement } from "@canva/design";

export const DOCS_URL = "https://www.canva.dev/docs/apps/";

export const App = () => {
  
  const [textInput, setTextInput] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleImageUpload() {
    // Prevent empty submissions
    if (!textInput) return; 

    setLoading(true);

    try {
      // 1. Send the target URL to your Vercel backend
      const response = await fetch("https://web-screenshots-two.vercel.app/api/screenshot", {
        method:"POST",
        headers:{
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ url: textInput }), 
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // 2. Extract the base64 image string from the backend's JSON response
      const data = await response.json();

      if (!data.image) {
         throw new Error("No image data returned from backend");
      }

      // 3. Upload the base64 image (NOT the website URL) to Canva
      const asset = await upload({
        type: "image",
        mimeType: "image/png",
        url: data.image,          // The base64 string from Vercel
        thumbnailUrl: data.image, // Reuse the base64 string for the thumbnail
        aiDisclosure:"none"
      });

      // 4. Drop the uploaded image onto the canvas
      await addNativeElement({
        type: "image",
        ref: asset.ref,
        altText:{
          text: `Screenshot of ${textInput}`, // Good for accessibility
          decorative: false
        }
      });
      
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.scrollContainer}>
      <Rows spacing="2u">
        <Text>
          <FormattedMessage
            defaultMessage="
              Paste a link to the website you want to capture:
            "
            description="Instructions for how to make changes to the app. Do not translate <code>src/app.tsx</code>."
          />
        </Text>
  
        
        <TextInput
          value={textInput}
          onChange={(textInput) => setTextInput(textInput)}
        />

        <Button
          variant="primary"
          onClick={handleImageUpload}
          loading={loading}
          stretch
        // eslint-disable-next-line formatjs/no-literal-string-in-jsx
        >
          Add Image
        </Button>
      </Rows>
    </div>
  );
};
