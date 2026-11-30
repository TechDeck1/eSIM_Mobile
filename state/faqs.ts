export interface SearchContent {
    id: number;
    heading: string;
    description: string;
}

export const faqs: SearchContent[] = [
    {
        id: 1,
        heading: 'What countries and networks do the eSIM data plans cover?',
    description: `<div class="accordion-body">
        <p><strong>Quick answer:</strong> we cover 190+ destinations worldwide. Find your country in the table to see which local network your eSIM will connect to once you arrive.</p>
        <div class="country_list">
            <table class="table table-striped" width="100%">
                <thead>
                    <tr>
                        <th width="44%">Country</th>
                        <th width="56%">Networks</th>
                    </tr>
                </thead>
                <tbody>
                        <tr>
                            <td>Afghanistan</td>
                            <td>Roshan Afghanistan</td>
                        </tr>
                        <tr>
                            <td>Albania</td>
                            <td>Vodafone Albania, TELEKOM ALBANIA</td>
                        </tr>
                        <tr>
                            <td>Algeria</td>
                            <td>Orascom Algeria, Oreedo Algeria</td>
                        </tr>
                        <tr>
                            <td>Andorra</td>
                            <td>Andorra Telecom</td>
                        </tr>
                        <tr>
                            <td>Anguilla</td>
                            <td>Cable and Wireless Anguilla</td>
                        </tr>
                        <tr>
                            <td>Antigua and Barbuda</td>
                            <td>C &amp; W Antigua and Barbuda</td>
                        </tr>
                        <tr>
                            <td>Argentina</td>
                            <td>AMX/Claro Argentina, Personal Argentina, Movistar Argentina</td>
                        </tr>
                        <tr>
                            <td>Armenia</td>
                            <td>Vivacell Armenia, UCOM Armenia</td>
                        </tr>
                        <tr>
                            <td>Australia</td>
                            <td>Vodafone Australia, Optus Australia</td>
                        </tr>
                        <tr>
                            <td>Austria</td>
                            <td>A1 Austria, H3G Austria, T-Mobile Austria</td>
                        </tr>
                        <tr>
                            <td>Azerbaijan</td>
                            <td>Bakcell Azerbaijan, Azercell Azerbaijan</td>
                        </tr>
                        <tr>
                            <td>Bahamas</td>
                            <td>BTC (Bahamas Telecommunications Company)</td>
                        </tr>
                        <tr>
                            <td>Bahrain</td>
                            <td>Zain Bahrain, Batelco Bahrain</td>
                        </tr>
                        <tr>
                            <td>Bangladesh</td>
                            <td>Grameenphone Bangladesh, Banglalink Digital Communications</td>
                        </tr>
                        <tr>
                            <td>Barbados</td>
                            <td>C &amp; W Barbados</td>
                        </tr>
                        <tr>
                            <td>Belarus</td>
                            <td>Unitary velcom Belarus</td>
                        </tr>
                        <tr>
                            <td>Belgium</td>
                            <td>Telenet Belgium, ORANGE Belgium, Proximus Belgium</td>
                        </tr>
                        <tr>
                            <td>Belize</td>
                            <td>Belize Telemedia</td>
                        </tr>
                        <tr>
                            <td>Bermuda</td>
                            <td>Bermuda Digital Communication</td>
                        </tr>
                        <tr>
                            <td>Bolivia</td>
                            <td>Tigo Bolivia</td>
                        </tr>
                        <tr>
                            <td>Bosnia and Herzegovina</td>
                            <td>BH Telecom Bosnia &amp; Herzegov, Public Enterprise Bosnia and Herzegovina, Mtel Bosnia and Herzegovina</td>
                        </tr>
                        <tr>
                            <td>Brazil</td>
                            <td>TIM Brazil, Vivo Brazil</td>
                        </tr>
                        <tr>
                            <td>British Virgin Islands</td>
                            <td>C&amp;W LIME British Virgin Islands</td>
                        </tr>
                        <tr>
                            <td>Bulgaria</td>
                            <td>Vivacom Bulgarian, Yettel Bulgaria, A1 Bulgeria</td>
                        </tr>
                        <tr>
                            <td>Cambodia</td>
                            <td>Smart Axiata, CamGSM/Cellcard Cambodia, Viettel/Metfone Cambodia</td>
                        </tr>
                        <tr>
                            <td>Canada</td>
                            <td>Telus Canada, Bell Canada, Rogers Canada, SaskTel, Freedom Mobile Canada, Bragg Communications Inc</td>
                        </tr>
                        <tr>
                            <td>Cape Verde</td>
                            <td>Alou Cape Verde</td>
                        </tr>
                        <tr>
                            <td>Cayman Islands</td>
                            <td>LIME / Cable &amp; Wirel.</td>
                        </tr>
                        <tr>
                            <td>Chad</td>
                            <td>Zain/Airtel/Celtel Chad</td>
                        </tr>
                        <tr>
                            <td>Chile</td>
                            <td>Claro Chile, Movistar Chile, WOM Chile</td>
                        </tr>
                        <tr>
                            <td>China</td>
                            <td>China Unicom, China Telecom, China Mobile</td>
                        </tr>
                        <tr>
                            <td>Colombia</td>
                            <td>TIGO/Colombia Movil, Claro Colombia</td>
                        </tr>
                        <tr>
                            <td>Congo Dem. Rep</td>
                            <td>ZAIN Congo RDC</td>
                        </tr>
                        <tr>
                            <td>Congo Republic</td>
                            <td>Airtel Congo Rep</td>
                        </tr>
                        <tr>
                            <td>Costa Rica</td>
                            <td>Claro Costa Rica, Telefonica Costa Rica</td>
                        </tr>
                        <tr>
                            <td>Croatia</td>
                            <td>Hrvatski Croatia, Tele2 Croatia, VIPnet Croatia</td>
                        </tr>
                        <tr>
                            <td>Curacao</td>
                            <td>Polycom/Digicel Curacao</td>
                        </tr>
                        <tr>
                            <td>Cyprus</td>
                            <td>Primetel Cyprus, Epic Cyprus, Cyta Cyprus</td>
                        </tr>
                        <tr>
                            <td>Czech Republic</td>
                            <td>O2 Czech Republic, T-Mobile Czech Republic, Vodafone Czech Republic</td>
                        </tr>
                        <tr>
                            <td>Denmark</td>
                            <td>TDC/nuuday Denmark, Telenor Denmark, HI3G Denmark, Telia Denmark</td>
                        </tr>
                        <tr>
                            <td>Dominica</td>
                            <td>C&amp;W  Dominica</td>
                        </tr>
                        <tr>
                            <td>Dominican Republic</td>
                            <td>Claro Dominican Republic</td>
                        </tr>
                        <tr>
                            <td>Ecuador</td>
                            <td>Claro Ecuador, Movistar Ecuador</td>
                        </tr>
                        <tr>
                            <td>Egypt</td>
                            <td>Etisalat Egypt, Orange Egypt</td>
                        </tr>
                        <tr>
                            <td>El Salvador</td>
                            <td>Personal El Salvador, Tigo El Salvador, Telef El Salvador</td>
                        </tr>
                        <tr>
                            <td>Estonia</td>
                            <td>Elisa Estonia, Tele2 Estonia, Telia Estonia</td>
                        </tr>
                        <tr>
                            <td>Faroe Islands</td>
                            <td>Vodafone Faroe Islands, Faroese Telecom</td>
                        </tr>
                        <tr>
                            <td>Fiji</td>
                            <td>Vodafone Fiji</td>
                        </tr>
                        <tr>
                            <td>Finland</td>
                            <td>lands Telekommunikation Ab, Elisa Finland, DNA Finland, Telia Finland</td>
                        </tr>
                        <tr>
                            <td>France</td>
                            <td>Orange France, Bouygues France</td>
                        </tr>
                        <tr>
                            <td>French Guiana</td>
                            <td>Bouygues/DigiCel French Guiana</td>
                        </tr>
                        <tr>
                            <td>Gabon</td>
                            <td>ZAIN/Celtel Gabon</td>
                        </tr>
                        <tr>
                            <td>Georgia</td>
                            <td>Geocell Georgia, Mobitel Georgia</td>
                        </tr>
                        <tr>
                            <td>Germany</td>
                            <td>O2 Germany, Vodafone Germany, T-Mobile Germany</td>
                        </tr>
                        <tr>
                            <td>Ghana</td>
                            <td>Airtel Ghana Limited</td>
                        </tr>
                        <tr>
                            <td>Gibraltar</td>
                            <td>Gibtelecom Gibraltar</td>
                        </tr>
                        <tr>
                            <td>Greece</td>
                            <td>Vodafone Greece, Wind Greece (Nova), Cosmote Greece</td>
                        </tr>
                        <tr>
                            <td>Grenada</td>
                            <td>Cable &amp; Wireless Grenada</td>
                        </tr>
                        <tr>
                            <td>Guadeloupe</td>
                            <td>Dauphin</td>
                        </tr>
                        <tr>
                            <td>Guam</td>
                            <td>Docomo</td>
                        </tr>
                        <tr>
                            <td>Guatemala</td>
                            <td>Claro Guatemala</td>
                        </tr>
                        <tr>
                            <td>Guyana</td>
                            <td>U Mobile Cellular Inc</td>
                        </tr>
                        <tr>
                            <td>Honduras</td>
                            <td>Claro Honduras, Tigo Honduras</td>
                        </tr>
                        <tr>
                            <td>Hong Kong</td>
                            <td>H3G Hong Kong, SmarTone Hong Kong</td>
                        </tr>
                        <tr>
                            <td>Hungary</td>
                            <td>Telenor Hungary, Vodafone Hungary, T-Mobile Hungary</td>
                        </tr>
                        <tr>
                            <td>Iceland</td>
                            <td>Nova Iceland, Fjarskipti (VF) Iceland, Landssiminn - ISLPS</td>
                        </tr>
                        <tr>
                            <td>India</td>
                            <td>Idea Cellular-EH India, Idea Cellular-ID India, Idea Cellular-IB India, Vodafone India (Mumbai), Bharti Airtel India (Rajasthan INDH1), Fascel India, Vi - Maharashtra and Goa, Idea Cellular-IE India, Idea Cellular-EK India, Vodafone India Essar BT, Vi - Kolkata, Vodafone India, Idea Cellular-EU India, Idea Cellular-IH India, Bharti Airtel India (Rajasthan INDJH), Idea Cellular-IK India, Idea Cellular-IM India, Idea Cellular-IO India, Idea Cellular-IR India, Idea Cellular-IT India, Idea Cellular-IU India, Idea Cellular-IW India, Bharti Airtel India (Karnataka INDJB), Idea Cellular-SP India, Vi - Maharashtra &amp; Goa, Idea Cellular-SK India, Bharti Airtel India (Chennai INDSC), Bharti Airtel India (Kolkata INDMT), Idea Cellular-IJ India, Bharti Airtel India (Himachal Pradesh INDBL), Idea Cellular-MP India, Idea Cellular-BI India, Idea Cellular-07 India, Bharti Airtel Limited (UP East IND10), Bharti Airtel India (Orissa IND11), Bharti Airtel India (Bihar IND12), Bharti Airtel India (West Bengal IND14), Bharti Airtel India (Assam IND15), Bharti Airtel India (North East), Bharti Airtel India (Mumbai INDA1), Bharti Airtel India (Maharashtra INDA2), Bharti Airtel India (Gujarat INDA3), Bharti Airtel India (Tamil Nadu INDA4), Bharti Airtel India (Haryana INDA5), Bharti Airtel India (UP West INDA6), Bharti Airtel India (Kerala INDA7), Bharti Airtel India (Madhya Pradesh INDA8), Bharti Airtel India (Punjab INDA9), Vi - Assam, Bharti Airtel India (Delhi), Vodafone India Essar</td>
                        </tr>
                        <tr>
                            <td>Indonesia</td>
                            <td>Telkomsel indonesia</td>
                        </tr>
                        <tr>
                            <td>Iran</td>
                            <td>MCI Iran</td>
                        </tr>
                        <tr>
                            <td>Iraq</td>
                            <td>Korek Telecom Company</td>
                        </tr>
                        <tr>
                            <td>Ireland</td>
                            <td>H3G Ireland, Meteor Mobile Ireland, Vodafone Ireland</td>
                        </tr>
                        <tr>
                            <td>Israel</td>
                            <td>Pelephone Israel, Hot Mobile Israel, Partner Israel</td>
                        </tr>
                        <tr>
                            <td>Italy</td>
                            <td>Vodafone Italy, Wind Italy, Iliad Italy</td>
                        </tr>
                        <tr>
                            <td>Jamaica</td>
                            <td>Cable &amp; Wireless Jamaica</td>
                        </tr>
                        <tr>
                            <td>Japan</td>
                            <td>NTT Docomo Japan, SoftBank Japan</td>
                        </tr>
                        <tr>
                            <td>Jordan</td>
                            <td>ZAIN Jordan, Umniah Mobile Company</td>
                        </tr>
                        <tr>
                            <td>Kazakhstan</td>
                            <td>Kar-Tel (Beeline) Kazakhstan, Kcell JSC, Tele2 Kazakhstan</td>
                        </tr>
                        <tr>
                            <td>Kenya</td>
                            <td>Airtel Kenya</td>
                        </tr>
                        <tr>
                            <td>Kosovo</td>
                            <td>IPKO Kosovo</td>
                        </tr>
                        <tr>
                            <td>Kuwait</td>
                            <td>Zain Kuwait, Kuwait Telecom Company K S C</td>
                        </tr>
                        <tr>
                            <td>Kyrgyzstan</td>
                            <td>Sky Mobile Kyrgyzstan (Beeline)</td>
                        </tr>
                        <tr>
                            <td>Laos</td>
                            <td>ETL Mobile</td>
                        </tr>
                        <tr>
                            <td>Latvia</td>
                            <td>Bite Latvia, Tele2 Latvia, Latvijas Mobilais Latvia</td>
                        </tr>
                        <tr>
                            <td>Liechtenstein</td>
                            <td>Orange Lichtenstein, Telecom Liechtenstein AG</td>
                        </tr>
                        <tr>
                            <td>Lithuania</td>
                            <td>Bite Lithuania, Tele2 Lithuania, Omnitel Lithuania</td>
                        </tr>
                        <tr>
                            <td>Luxembourg</td>
                            <td>Orange Luxembourg, Tango Luxembourg</td>
                        </tr>
                        <tr>
                            <td>Macao China</td>
                            <td>Hutchison Telephone Macau Company Limited, CTM Macao</td>
                        </tr>
                        <tr>
                            <td>Macedonia</td>
                            <td>VIP Mobile Macedonia</td>
                        </tr>
                        <tr>
                            <td>Madagascar</td>
                            <td>Airtel Madagascar</td>
                        </tr>
                        <tr>
                            <td>Malawi</td>
                            <td>Airtel Malawi Limited</td>
                        </tr>
                        <tr>
                            <td>Malaysia</td>
                            <td>Digi Malaysia, Celcom Malaysia, U-Mobile Malaysia</td>
                        </tr>
                        <tr>
                            <td>Maldives</td>
                            <td>Dhiraagu Maldives</td>
                        </tr>
                        <tr>
                            <td>Malta</td>
                            <td>Vodafone Malta, GO Malta, Melita Malta</td>
                        </tr>
                        <tr>
                            <td>Mauritius</td>
                            <td>Cellplus Mobile Mauritius</td>
                        </tr>
                        <tr>
                            <td>Mexico</td>
                            <td>Telcel Mexico, AT&amp;T Mexico, Movistar Mexico</td>
                        </tr>
                        <tr>
                            <td>Moldova</td>
                            <td>Orange Moldova, Moldcell Moldova, Moldtelecom Moldova</td>
                        </tr>
                        <tr>
                            <td>Monaco</td>
                            <td>Monaco Telecom</td>
                        </tr>
                        <tr>
                            <td>Mongolia</td>
                            <td>MobiCom Corporation</td>
                        </tr>
                        <tr>
                            <td>Montenegro</td>
                            <td>MTEL Montenegro, Crnogorski Telekom Montenegro</td>
                        </tr>
                        <tr>
                            <td>Montserrat</td>
                            <td>Cable &amp; Wireless Montserrat</td>
                        </tr>
                        <tr>
                            <td>Morocco</td>
                            <td>Orange Morocco, Wana Morocco</td>
                        </tr>
                        <tr>
                            <td>Mozambique</td>
                            <td>VM Mozambique</td>
                        </tr>
                        <tr>
                            <td>Nepal</td>
                            <td>Ncell Nepal</td>
                        </tr>
                        <tr>
                            <td>Netherlands</td>
                            <td>KPN Netherlands, Odido Netherlands, Vodafone Netherlands</td>
                        </tr>
                        <tr>
                            <td>Netherlands Antilles</td>
                            <td>Setel Netherlands Antilles</td>
                        </tr>
                        <tr>
                            <td>New Zealand</td>
                            <td>Vodafone New Zealand, Spark New Zealand</td>
                        </tr>
                        <tr>
                            <td>Nicaragua</td>
                            <td>Claro Nicaragua (EN)</td>
                        </tr>
                        <tr>
                            <td>Niger</td>
                            <td>Zain/CelTel Niger</td>
                        </tr>
                        <tr>
                            <td>Nigeria</td>
                            <td>Glo Nigeria, Airtel/ZAIN Nigeria</td>
                        </tr>
                        <tr>
                            <td>Norway</td>
                            <td>Telenor Norway, Telia Norway, ICE Norway</td>
                        </tr>
                        <tr>
                            <td>Oman</td>
                            <td>Vodafone Oman, Ooredoo Oman</td>
                        </tr>
                        <tr>
                            <td>Pakistan</td>
                            <td>Jazz (Mobilink) Pakistan</td>
                        </tr>
                        <tr>
                            <td>Palestinian Territory</td>
                            <td>Jawwal</td>
                        </tr>
                        <tr>
                            <td>Panama</td>
                            <td>Telefonica Panama, Cable &amp; Wireless Panama</td>
                        </tr>
                        <tr>
                            <td>Paraguay</td>
                            <td>Tigo/Telecel Paraguay, N cleo S A</td>
                        </tr>
                        <tr>
                            <td>Peru</td>
                            <td>Claro Peru, Movistar Peru</td>
                        </tr>
                        <tr>
                            <td>Philippines</td>
                            <td>Globe Philippines, Smart Philippines</td>
                        </tr>
                        <tr>
                            <td>Poland</td>
                            <td>Plus Poland</td>
                        </tr>
                        <tr>
                            <td>Portugal</td>
                            <td>NOS Portugal, Vodafone Portugal, TMN/MEO Portugal</td>
                        </tr>
                        <tr>
                            <td>Puerto Rico</td>
                            <td>Puerto Rico Telephone Company Inc, Liberty</td>
                        </tr>
                        <tr>
                            <td>Qatar</td>
                            <td>Vodafone Qatar, Ooredoo Qatar</td>
                        </tr>
                        <tr>
                            <td>Reunion</td>
                            <td>TELCO, Orange</td>
                        </tr>
                        <tr>
                            <td>Romania</td>
                            <td>DIGI Romania, Orange Romania, Telekom Romania, Vodafone Romania</td>
                        </tr>
                        <tr>
                            <td>Russian Federation</td>
                            <td>Beeline Russia (VimpelCom)</td>
                        </tr>
                        <tr>
                            <td>Rwanda</td>
                            <td>Tigo Rwanda</td>
                        </tr>
                        <tr>
                            <td>Saint Kitts and Nevis</td>
                            <td>Cable &amp; Wireless Saint Kitts and Nevis</td>
                        </tr>
                        <tr>
                            <td>Saint Lucia</td>
                            <td>Cable &amp; Wireless Saint Lucia</td>
                        </tr>
                        <tr>
                            <td>Saint Vincent and Grenadines</td>
                            <td>C &amp; W Saint Vincent and Grenadines</td>
                        </tr>
                        <tr>
                            <td>Saudi Arabia</td>
                            <td>Mobily Saudi Arabia</td>
                        </tr>
                        <tr>
                            <td>Senegal</td>
                            <td>Orange/Sonatel Senegal</td>
                        </tr>
                        <tr>
                            <td>Serbia</td>
                            <td>A1 Serbia, Yettel</td>
                        </tr>
                        <tr>
                            <td>Singapore</td>
                            <td>Singtel Singapore, Starhub Singapore</td>
                        </tr>
                        <tr>
                            <td>Slovakia</td>
                            <td>O2 Slovakia, Orange Slovakia, Slovak Telekom (DT) Slovakia</td>
                        </tr>
                        <tr>
                            <td>Slovenia</td>
                            <td>Telemach Slovenia, A1 Slovenia, Telekom Slovenia</td>
                        </tr>
                        <tr>
                            <td>South Africa</td>
                            <td>Vodacom South Africa, Telkom SA</td>
                        </tr>
                        <tr>
                            <td>South Korea</td>
                            <td>SK Telecom South Korea, KT South Korea</td>
                        </tr>
                        <tr>
                            <td>Spain</td>
                            <td>Movistar Spain, Orange Spain, Vodafone Spain</td>
                        </tr>
                        <tr>
                            <td>Sri Lanka</td>
                            <td>Mobitel Sri Lanka, Hutchison Sri Lanka, Dialog Axiata Sri Lanka</td>
                        </tr>
                        <tr>
                            <td>Sudan</td>
                            <td>Zain Sudan</td>
                        </tr>
                        <tr>
                            <td>Suriname</td>
                            <td>Digicel Suriname</td>
                        </tr>
                        <tr>
                            <td>Sweden</td>
                            <td>Telenor (Vodafone) Sweden, H3G Sweden, Telia Sweden, Tele2 Sweden</td>
                        </tr>
                        <tr>
                            <td>Switzerland</td>
                            <td>Sunrise Switzerland, Salt Switzerland</td>
                        </tr>
                        <tr>
                            <td>Taiwan</td>
                            <td>Chunghwa Telecom Taiwan, Far EasTone Taiwan, Mobile Taiwan</td>
                        </tr>
                        <tr>
                            <td>Tanzania</td>
                            <td>ZAIN/Celtel Tanzania</td>
                        </tr>
                        <tr>
                            <td>Thailand</td>
                            <td>DTAC Thailand, AIS Thailand, True Thailand</td>
                        </tr>
                        <tr>
                            <td>Trinidad and Tobago</td>
                            <td>Digicel Trinidad &amp; Tobago</td>
                        </tr>
                        <tr>
                            <td>Tunisia</td>
                            <td>Tunisie Telecom, Ooredoo Tunisie</td>
                        </tr>
                        <tr>
                            <td>Turkey</td>
                            <td>Turk Telekom Turkey, Vodafone Turkey, Turkcell Turkey</td>
                        </tr>
                        <tr>
                            <td>Turks and Caicos Islands</td>
                            <td>Cable &amp; Wireless (TCI) Turks and Caicos</td>
                        </tr>
                        <tr>
                            <td>Uganda</td>
                            <td>Airtel/Warid Uganda</td>
                        </tr>
                        <tr>
                            <td>Ukraine</td>
                            <td>KyivStar Ukraine, MTS Ukraine</td>
                        </tr>
                        <tr>
                            <td>United Arab Emirates</td>
                            <td>Etisalat UAE, DU UAE</td>
                        </tr>
                        <tr>
                            <td>United Kingdom</td>
                            <td>EE UK, O2 UK, Vodafone UK, H3G UK</td>
                        </tr>
                        <tr>
                            <td>United States</td>
                            <td>Verizon USA, AT&amp;T USA, T-Mobile USA</td>
                        </tr>
                        <tr>
                            <td>Uruguay</td>
                            <td>Movistar Uruguay</td>
                        </tr>
                        <tr>
                            <td>Uzbekistan</td>
                            <td>Unitel Uzbekistan (Beeline), Ucell/Coscom Uzbekistan</td>
                        </tr>
                        <tr>
                            <td>Venezuela</td>
                            <td>Digitel Venezuela</td>
                        </tr>
                        <tr>
                            <td>Vietnam</td>
                            <td>Viettel Vietnam, Vinaphone Vietnam</td>
                        </tr>
                        <tr>
                            <td>Zambia</td>
                            <td>Airtel/Zain/Celtel Zambia</td>
                        </tr>
                </tbody>
            </table>
        </div>
        <p class="mt-3"><strong>Remember:</strong> a plan only works in the country it was bought for. Going to more than one country? Check each one in the table above and pick the right plan for each.</p>
    </div>`
    },
    {
        id: 2,
        heading: 'How to Activate an eSIM?',
        description: `<div class="accordion-body">
        <p><strong>Quick answer:</strong> scan the QR code, tap the prompt that pops up, then turn on Data Roaming.</p>
        <h4>What you need first</h4>
        <ul>
            <li>An eSIM-compatible phone that is not carrier-locked</li>
            <li>A Wi-Fi connection while you install</li>
            <li>The QR code from your confirmation email</li>
        </ul>
        <h4>Step by step</h4>
        <ol>
            <li>Show the QR code on a second screen, or print it out.</li>
            <li>Open your phone's <strong>Camera</strong> and hold it over the code.</li>
            <li>Tap the <strong>Cellular Plan Detected</strong> notification, then follow the prompts. Accepting the defaults is fine.</li>
            <li>Go to <strong>Settings</strong> &gt; <strong>Cellular Data</strong> and pick the new line. It might be called <strong>Secondary</strong> or <strong>Personal</strong>.</li>
            <li>Enable <strong>Data Roaming</strong> for that line. You're connected.</li>
        </ol>
    </div>`
    },
    {
        id: 3,
        heading: 'How can I install the eSIM Data Plan if I encounter the "Cannot be Added" error on my iPhone or Android device?',
        description: `<div class="accordion-body">
        <p>Don't worry, this message is common and usually has a simple cause.</p>
        <h4>Typical reasons</h4>
        <ul>
            <li>Your phone had no internet while installing</li>
            <li>The eSIM was actually installed on the first try, and you are scanning it a second time</li>
            <li>The phone is locked to a carrier</li>
            <li>The phone software is out of date</li>
        </ul>
        <h4>What to try</h4>
        <ol>
            <li>Connect to a reliable Wi-Fi network.</li>
            <li>Open <strong>Settings</strong> &gt; <strong>Cellular</strong> (<strong>Mobile Data</strong> in the UK). If a new line named <strong>Personal</strong>, <strong>Travel</strong> or <strong>Secondary</strong> is already listed, the install worked.</li>
            <li>Open that line and make sure <strong>Turn On This Line</strong> and <strong>Data Roaming</strong> are both on.</li>
            <li>If the line is missing, update your phone's software, restart it and try the QR code once more.</li>
        </ol>
        <p>Still stuck? Send us a screenshot of the error through the <a href="/contact-us">contact page</a>.</p>
    </div>`
    },
    {
        id: 4,
        heading: 'What should I do if my device displays "Unsupported eSIM"?',
        description: `<div class="accordion-body">
        <h3>This eSIM is from a carrier that is not currently supported on this iPhone.</h3>
        <img src="assets/Images/iPhone_error.jpeg" class="error_img mb-3" alt="" />
        <p><strong>In plain words:</strong> your iPhone is still locked to the network you bought it from, so it refuses plans from anyone else.</p>
        <h4>Confirm it in three taps</h4>
        <p><strong>Settings</strong> &gt; <strong>General</strong> &gt; <strong>About</strong>, then read the <strong>Carrier Lock</strong> line.</p>
        <ul>
            <li><strong>No SIM restrictions</strong>: your phone is unlocked, and the problem is something else.</li>
            <li>Anything different: your phone is locked.</li>
        </ul>
        <h4>Next step</h4>
        <p>Get in touch with your carrier through their helpline or online chat and ask them to unlock your phone. After that, install the eSIM again.</p>
    </div>`
    },
    {
        id: 5,
        heading: 'How do I activate an eSIM using a manual activation code?',
        description: `<div class="accordion-body">
        <p>If scanning isn't possible, you can enter the setup details by hand. Keep these two items from your account or email ready:</p>
        <ul>
            <li><strong>SM-DP+ Address</strong></li>
            <li><strong>Activation Code</strong></li>
        </ul>
        <h3 class="my-3">iOS / iPhone</h3>
        <div class="row g-3 mb-3">
            <div class="col-6 col-md-3">
                <img src="assets/Images/iOS_step_3.jpg" class="error_img" alt="" />
            </div>
            <div class="col-6 col-md-3">
                <img src="assets/Images/iOS_step_4.jpg" class="error_img" alt="" />
            </div>
        </div>
        <ol class="mb-3">
            <li>Launch <strong>Settings</strong> and tap <strong>Cellular</strong>.</li>
            <li>Select <strong>Add Data Plan</strong>. The scanner opens.</li>
            <li>At the bottom, tap <strong>Enter Details Manually</strong>.</li>
            <li>Fill in the SM-DP+ Address, then the Activation Code.</li>
            <li>Tap <strong>Next</strong> and wait for the plan to be added.</li>
        </ol>
        <h3 class="my-3"><strong>Android</strong></h3>
        <div class="row g-3 mb-3">
            <div class="col-6 col-md-3">
                <img src="assets/Images/iOS_step_1.png" class="error_img" alt="" />
            </div>
            <div class="col-6 col-md-3">
                <img src="assets/Images/iOS_step_2.png" class="error_img" alt="" />
            </div>
        </div>
        <ol>
            <li>Launch <strong>Settings</strong> &gt; <strong>Network and Internet</strong> &gt; <strong>SIMs</strong>.</li>
            <li>Press the <strong>+</strong> icon and choose <strong>Download a SIM instead?</strong></li>
            <li>Confirm with <strong>Yes</strong> and <strong>Next</strong> to open the camera.</li>
            <li>Select <strong>Need help?</strong>, then <strong>Enter it manually</strong>.</li>
            <li>Enter the code shown in your <strong>eSIMIFY account</strong>.</li>
            <li>Finish the on-screen prompts and your plan is ready.</li>
        </ol>
    </div>`
    },
    {
        id: 6,
        heading: 'Does the eSIM come with an actual mobile number?',
        description: `<div class="accordion-body">
        <p><strong>Short answer: no.</strong></p>
        <p>Our eSIMs are built for internet only. They don't include a phone number, so you can't use them for normal voice calls or text messages.</p>
        <h4>How to call and message anyway</h4>
        <p>Use apps that run over data, such as WhatsApp, FaceTime, Telegram or Skype. They work just as well on your eSIM connection.</p>
    </div>`
    },
    {
        id: 7,
        heading: 'Is it possible to add more data to my plan?',
        description: `<div class="accordion-body">
        <p><strong>Yes, in most cases</strong> you can top up with extra data and carry on using the same eSIM.</p>
        <p>Whether this is offered depends on the plan you purchased, so look at your plan in <strong>My Plans</strong> to see if a top-up is available for it.</p>
    </div>`
    },
    {
        id: 8,
        heading: 'Locked Phone?',
        description: `<div class="accordion-body">
        <h4>What does "locked" mean?</h4>
        <p>A locked phone only works with the carrier that sold it. When you try to install our eSIM, you will get an error. On iPhone the message is <strong>Data Plans from This Network Provider Cannot Be Added.</strong></p>
        <img src="assets/Images/Locked_1.jpg" class="error_img mb-2" alt="" />

        <h4 class="mt-2">How can I tell if mine is locked?</h4>
        <p>On an iPhone, open <strong>Settings</strong> &gt; <strong>General</strong> &gt; <strong>About</strong> and look at <strong>Network Provider Lock</strong>.</p>
        <img src="assets/Images/Locked_2.png" class="error_img mb-2" alt="" />

        <h4>Who can unlock it?</h4>
        <p>Only the carrier you bought the phone from. Ask them to remove the lock, which they can generally do remotely.</p>
        <p>Until the lock is removed, no eSIM can be installed, so it's best to sort this out before your trip.</p>
    </div>`
    },
    {
        id: 10,
        heading: 'Is it possible to enable an eSIM on multiple devices?',
        description: `<div class="accordion-body">
        <p><strong>One eSIM means one device.</strong> It cannot be copied or shared across phones, tablets or laptops.</p>
        <h4>Need data on more than one device?</h4>
        <ul>
            <li><strong>Hotspot:</strong> switch on Mobile Hotspot or Internet Sharing on the phone holding the eSIM and join it from your other devices (where your region supports it).</li>
            <li><strong>Extra eSIMs:</strong> order one eSIM for every additional device.</li>
        </ul>
    </div>`
    },
    {
        id: 11,
        heading: 'Is it possible to install multiple eSIM packages on your phone?',
        description: `<div class="accordion-body">
        <p><strong>Yes, you can keep several, but only some can run at once.</strong></p>
        <table class="table table-striped">
            <thead>
                <tr>
                    <th>Stored on the phone</th>
                    <th>Active at one time</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td>Several eSIM plans on most eSIM phones</td>
                    <td>One physical SIM and one eSIM</td>
                </tr>
            </tbody>
        </table>
        <p class="mt-3">The two active lines are usually called Primary and Secondary. To move between eSIM plans, just change the active one in settings. Nothing needs to be deleted.</p>
        <p>Menus differ from phone to phone, so check your device's guide for exact steps.</p>
    </div>`
    },
    {
        id: 12,
        heading: 'How long does it take for a new eSIM to activate?',
        description: `<div class="accordion-body">
        <p><strong>Seconds, not hours.</strong></p>
        <p>With our network partners an eSIM generally activates in <strong>less than 20 seconds</strong>, depending on the coverage where you are.</p>
        <p>Once the email with your QR code lands in your inbox, you can install it straight away.</p>
    </div>`
    },
    {
        id: 13,
        heading: 'How to permanently delete an eSIM from your device?',
        description: `<div class="accordion-body">
        <p><strong>Read this before you delete:</strong> removing an eSIM <strong>permanently deactivates</strong> it on the network. It <strong>cannot be reactivated</strong>, and you'd need to order a new one if you want more data.</p>
        <h4>iPhone (iOS)</h4>
        <ol>
            <li>Tap <strong>Settings</strong>, then <strong>Cellular</strong>.</li>
            <li>Choose the eSIM plan to remove.</li>
            <li>Tap <strong>Remove Data Plan</strong> at the bottom of the page.</li>
        </ol>
        <h4>Android</h4>
        <ol>
            <li>Tap <strong>Settings</strong>, then <strong>Connections</strong> or <strong>Network and Internet</strong>.</li>
            <li>Open <strong>SIM Card Manager</strong>.</li>
            <li>Pick the eSIM and tap <strong>Remove</strong>.</li>
        </ol>
    </div>`
    },
    {
        id: 14,
        heading: 'No signal after activating eSIM',
        description: `<div class="accordion-body">
        <h4>What you may notice</h4>
        <ul>
            <li>Empty signal bars</li>
            <li>The phone endlessly searching</li>
            <li>A "No connection" status</li>
        </ul>
        <h4>Try these in order</h4>
        <ol>
            <li><strong>Check your location.</strong> An eSIM only works in its own country: an Italian eSIM in Italy, a USA eSIM in the USA, and so on. This is the most frequent reason.</li>
            <li>Make sure the eSIM line is switched on.</li>
            <li>Turn <strong>Data Roaming</strong> on for that line.</li>
            <li>Toggle <strong>Airplane Mode</strong> on and off after about 30 seconds.</li>
            <li>Restart your phone.</li>
        </ol>
        <p>Nothing helped? <a href="/contact-us">Contact us</a> and we'll look into it.</p>
    </div>`
    },
    {
        id: 15,
        heading: 'When does plan start?',
        description: `<div class="accordion-body">
        <p><strong>The clock starts at your first connection</strong>, in an allowed country on a supported network.</p>
        <p><strong>Example:</strong> you install the eSIM at home on Monday and land in your destination on Thursday. Your validity begins on Thursday, when your phone first connects, not on Monday.</p>
    </div>`
    },
    {
        id: 16,
        heading: 'Can I Top-up existing eSIM?',
        description: `<div class="accordion-body">
        <p><strong>Yes</strong>, and it takes place in your account.</p>
        <h4>You qualify when</h4>
        <ul>
            <li>You've consumed <strong>90% or more</strong> of the data in your current plan, and</li>
            <li>Your plan is <strong>still valid</strong> and hasn't expired.</li>
        </ul>
        <h4>How to do it</h4>
        <p>Log in, open <strong>My Plan</strong> and select the top-up option.</p>
    </div>`
    },
    {
        id: 17,
        heading: 'Does eSIM support Hotspot or mobile tethering?',
        description: `<div class="accordion-body">
        <p><strong>Yes, and it's free.</strong> You can turn your phone into a hotspot and share your eSIM internet with a laptop, tablet or a friend's phone at no extra cost.</p>
        <p><strong>Keep in mind:</strong> anything used by connected devices comes out of the same data allowance as your phone.</p>
    </div>`
    },
    {
        id: 18,
        heading: 'How do I check my data usage?',
        description: `<div class="accordion-body">
        <p><strong>Path:</strong> website login &gt; <strong>My Plans</strong> &gt; <strong>View Data Usage</strong>.</p>
        <p>It's worth looking now and then. When you have used 90% of your data, the top-up option becomes available.</p>
    </div>`
    },
    {
        id: 19,
        heading: 'What if I need to extend current plan validity?',
        description: `<div class="accordion-body">
        <p><strong>You can extend it with a top-up.</strong></p>
        <p>When your data usage hits <strong>90%</strong>, a top-up button shows up under <strong>My Plans</strong>. You need to be logged in to see it.</p>
        <p>Choose it, and your plan gets extra data with its validity extended.</p>
    </div>`
    },
    {
        id: 20,
        heading: 'How to Update APN Settings on iOS or Android?',
        description: `<div class="accordion-body">
            <h4 class="imp" ><span>IMPORTANT</span>: In most cases you do not need to change the APN. </h4>
            <p>Only follow this guide if your internet doesn't work after installing the eSIM. Unsure? Please <a href="/contact-us">Contact Us</a> first.</p>
            <h4><strong>iPhone / iPad (iOS)</strong></h4>
            <p class='mb-3'>
                <img src="assets/Images/APN_Settings1.PNG" alt="APN_Settings1" width="229" height="495"> 
                <img src="assets/Images/APN_Settings2.PNG" alt="APN_Settings2" width="229" height="495"> 
                <img src="assets/Images/APN_Settings3.PNG" alt="APN_Settings3" width="229" height="496">&nbsp;
            </p>
            <ol class="mb-3">
                <li>Tap <strong>Settings</strong> &gt; <strong>Cellular</strong> (also named Mobile or Mobile Service).</li>
                <li>Select the eSIM line. Names vary: Travel, Secondary, Mobile Data and others.</li>
                <li>Open <strong>Cellular Data Network</strong>.</li>
                <li>In the <strong>APN</strong> box, type the name from your activation email or from our support team. Delete any Username or Password text.</li>
                <li>Tap <strong>&lt; Connect</strong> in the top-left corner to save.</li>
                <li>Switch <strong>Airplane Mode</strong> on, wait half a minute, switch it off.</li>
            </ol>
            <p>Give it <strong>up to 15 minutes</strong> to authenticate before 4G LTE or 5G data starts flowing.</p>
            <h3>Android</h3>
            <ol>
                <li>Go to <strong>Settings</strong> &gt; <strong>Mobile &amp; Network</strong>.
                    <ul>
                        <li>On <strong>Samsung</strong>, use <strong>Settings</strong> &gt; <strong>Connections</strong> &gt; <strong>Mobile Networks</strong>.</li>
                    </ul>
                </li>
                <li>Tap the eSIM plan and open <strong>Access Point Names</strong>.</li>
                <li>Use the menu to choose <strong>New APN</strong>.</li>
                <li>Put <strong>globaldata</strong> (no quotes) in the <strong>APN</strong> field and leave username and password blank.</li>
                <li>Go back and tick the new APN to select it.</li>
                <li>Restart the phone to refresh the network.</li>
            </ol>
        </div>`
    }
];