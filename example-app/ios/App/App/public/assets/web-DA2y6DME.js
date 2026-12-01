import { t as WebPlugin } from "./index-LtylxEFG.js";
// node_modules/.bun/@capgo+capacitor-admob@file+..+3a7ef322fa77d354/node_modules/@capgo/capacitor-admob/dist/esm/web.js
var AdMobPlusWeb = class extends WebPlugin {
	addListener(eventName, listenerFunc) {
		return super.addListener(eventName, listenerFunc);
	}
	async start(...opts) {
		console.log("start", opts);
	}
	async configure(...opts) {
		console.log("configure", opts);
	}
	async configRequest(...opts) {
		console.log("configRequest", opts);
	}
	async requestConsentInfo(...opts) {
		console.log("requestConsentInfo", opts);
		return {
			status: "NOT_REQUIRED",
			isConsentFormAvailable: false,
			canRequestAds: true,
			privacyOptionsRequirementStatus: "NOT_REQUIRED"
		};
	}
	async showConsentForm() {
		console.log("showConsentForm");
		return {
			status: "NOT_REQUIRED",
			canRequestAds: true,
			privacyOptionsRequirementStatus: "NOT_REQUIRED"
		};
	}
	async showPrivacyOptionsForm() {
		console.log("showPrivacyOptionsForm");
	}
	async adCreate(...opts) {
		console.log("adCreate", opts);
	}
	async adIsLoaded(...opts) {
		console.log("adIsLoaded", opts);
		return false;
	}
	async adLoad(...opts) {
		console.log("adLoad", opts);
	}
	async adShow(...opts) {
		console.log("adShow", opts);
	}
	async adHide(...opts) {
		console.log("adHide", opts);
	}
	async feedAdCreate(...opts) {
		console.log("feedAdCreate", opts);
		return { id: 1 };
	}
	async feedAdDestroy(...opts) {
		console.log("feedAdDestroy", opts);
	}
	async feedAdLoad(...opts) {
		console.log("feedAdLoad", opts);
	}
	async feedAdIsLoaded(...opts) {
		console.log("feedAdIsLoaded", opts);
		return false;
	}
	async feedAdUpdateBounds(...opts) {
		console.log("feedAdUpdateBounds", opts);
	}
	async feedAdSetAutoRefresh(...opts) {
		console.log("feedAdSetAutoRefresh", opts);
	}
	async trackingAuthorizationStatus(...opts) {
		console.log("trackingAuthorizationStatus", opts);
		return { status: false };
	}
	async requestTrackingAuthorization(...opts) {
		console.log("requestTrackingAuthorization", opts);
		return { status: false };
	}
	async getPluginVersion() {
		return { version: "web" };
	}
};
export { AdMobPlusWeb };
